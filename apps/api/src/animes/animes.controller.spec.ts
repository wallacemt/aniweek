import { METHOD_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../auth/decorators/public.decorator';
import { AnimesController } from './animes.controller';

describe('AnimesController', () => {
  it('expõe apenas a temporada atual sem sessão', () => {
    const reflector = new Reflector();
    const descriptors = Object.getOwnPropertyDescriptors(
      AnimesController.prototype,
    );
    const publicRoutes = Object.entries(descriptors).flatMap(
      ([name, descriptor]) => {
        const handler: unknown = descriptor.value;
        if (
          name === 'constructor' ||
          typeof handler !== 'function' ||
          !Reflect.hasMetadata(METHOD_METADATA, handler)
        ) {
          return [];
        }

        return reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
          handler,
          AnimesController,
        ])
          ? [name]
          : [];
      },
    );

    expect(publicRoutes).toEqual(['getByCurrentSeason']);
  });
});
