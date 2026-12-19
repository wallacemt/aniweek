import { setDefaultResultOrder } from 'node:dns';
import { existsSync, readFileSync } from 'node:fs';
import { setDefaultAutoSelectFamilyAttemptTimeout } from 'node:net';
import { parseEnv } from 'node:util';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { Logger } from 'nestjs-pino';
import { parseAllowedOrigins } from './common/cors';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

// Happy Eyeballs (RFC 8305): o Node tenta IPv4 e IPv6 e usa o que conectar
// primeiro, com só 250ms (default) por tentativa antes de partir pra próxima
// família. Em rede virtualizada (WSL2/Docker Desktop) o handshake real pode
// passar de 1s (NAT da interface virtual) — o timeout curto derruba a
// tentativa antes dela completar, e todas as famílias de endereço acabam
// esgotadas mesmo com o host acessível (é isso que aparecia como "falha ao
// conectar" na API externa de animes, mas é falha de conexão local, não do
// provider).
setDefaultAutoSelectFamilyAttemptTimeout(3_000);
// Hosts como graphql.anilist.co resolvem tanto A (IPv4) quanto AAAA (IPv6).
// Em várias redes dev (WSL2 incluso) a rota IPv6 pública não existe de
// verdade — o pacote nem chega a ser recusado, só some (blackhole), o que é
// pior que uma recusa instantânea: o Happy Eyeballs acima ainda gasta o
// timeout inteiro tentando essa perna antes de cair pro IPv4 que de fato
// funciona. Preferir IPv4 na ordem de resolução evita pagar esse imposto em
// toda chamada externa — continua tentando IPv6 como fallback se o IPv4
// falhar.
setDefaultResultOrder('ipv4first');

async function bootstrap() {
  const frontendUrl =
    process.env.FRONTEND_URL ??
    (existsSync('.env')
      ? parseEnv(readFileSync('.env', 'utf8')).FRONTEND_URL
      : undefined);
  const allowedOrigins = parseAllowedOrigins(frontendUrl);

  // O ConfigModule valida uma URL canônica para os links do app. Ele lê o
  // ambiente ao importar AppModule, então a primeira origem precisa estar pronta.
  process.env.FRONTEND_URL = allowedOrigins[0];
  const { AppModule } = await import('./app.module.js');

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });
  app.useLogger(app.get(Logger));
  // Prod roda atrás de reverse proxy (Portainer/deploy/portainer-stack.yml)
  // que termina TLS. Sem isso, req.protocol/req.ip refletem a conexão
  // interna (http, IP do proxy) em vez do cliente real — mesma raiz do bug
  // de redirect_uri_mismatch do OAuth (LSF-2026-005), agora corrigido de
  // forma geral, não só pro callbackURL.
  app.set('trust proxy', 1);
  app.useGlobalFilters(new HttpExceptionFilter());
  // Security headers (LSF-2026-004/007): CSP, X-Content-Type-Options,
  // X-Frame-Options, HSTS etc. — a API não serve HTML, mas ainda serve o
  // Swagger em /docs e responde a chamadas de um front que roda em outra
  // origem, então esses headers continuam valendo (ex.: cliques em /docs,
  // MIME sniffing em respostas de erro).
  app.use(helmet());
  app.use(cookieParser());
  // A allowlist aceita origens separadas por vírgula. O CORS reflete apenas
  // a origem da requisição que corresponder a um item da lista.
  // credentials:true é obrigatório para o cookie httpOnly de refresh
  // (ADR-04) — sem isso o browser descarta o Set-Cookie em requests CORS.
  app.enableCors({
    origin: allowedOrigins,
    credentials: true,
  });

  const config = new DocumentBuilder()
    .setTitle('AnimeWeek API')
    .setVersion('0.0.1')
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, config));

  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
