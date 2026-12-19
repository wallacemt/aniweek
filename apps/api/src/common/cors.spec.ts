import { parseAllowedOrigins } from './cors';

describe('parseAllowedOrigins', () => {
  it('separa origens pela vírgula e descarta itens vazios', () => {
    expect(
      parseAllowedOrigins(' http://localhost:5173, , http://127.0.0.1:5173, '),
    ).toEqual(['http://localhost:5173', 'http://127.0.0.1:5173']);
  });

  it.each([undefined, '', ' , '])(
    'usa localhost quando a configuração não contém origens (%s)',
    (value) => {
      expect(parseAllowedOrigins(value)).toEqual(['http://localhost:5173']);
    },
  );
});
