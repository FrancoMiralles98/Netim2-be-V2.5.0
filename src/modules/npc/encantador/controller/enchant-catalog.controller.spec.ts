import { INestApplication, UnauthorizedException, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request = require('supertest');
import { AccessTokenGuard } from '../../../auth/guards/access-token.guard';
import { ApiResponseInterceptor } from '../../../shared/interceptors/api-response.interceptor';
import { ApiExceptionFilter } from '../../../shared/filters/api-exception.filter';
import { EnchantCatalogService } from '../servicios/enchant-catalog.service';
import { EnchantCatalogController } from './enchant-catalog.controller';

describe('EnchantCatalogController HTTP', () => {
    let app: INestApplication;
    const catalog = new EnchantCatalogService();
    const guard = { canActivate: jest.fn(() => true) };
    const getBonuses = jest.spyOn(catalog, 'getBonuses');

    beforeAll(async () => {
        const module = await Test.createTestingModule({ controllers: [EnchantCatalogController],
            providers: [{ provide: EnchantCatalogService, useValue: catalog }],
        }).overrideGuard(AccessTokenGuard).useValue(guard).compile();
        app = module.createNestApplication();
        app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
        app.useGlobalInterceptors(new ApiResponseInterceptor());
        app.useGlobalFilters(new ApiExceptionFilter());
        await app.init();
    });
    beforeEach(() => jest.clearAllMocks());
    afterAll(async () => { await app.close(); });

    it('expone el catálogo sin personaje y con el formato global de respuesta', async () => {
        const expected = catalog.getBonuses({ subTypeEquip: 'arma' });
        getBonuses.mockClear();
        const { body } = await request(app.getHttpServer()).get('/npc/encantador/bonuses?subTypeEquip=arma').expect(200);
        expect(body).toEqual({ success: true, message: 'Ok', data: expected });
        expect(getBonuses).toHaveBeenCalledWith({ subTypeEquip: 'arma' });
    });

    it.each(['', '?subTypeEquip=espada', '?subTypeEquip=', '?subTypeEquip=arma&subTypeEquip=escudo'])
        ('valida la query %s antes de consultar el catálogo', async query => {
            const { body } = await request(app.getHttpServer()).get('/npc/encantador/bonuses' + query).expect(400);
            expect(body.success).toBe(false);
            expect(getBonuses).not.toHaveBeenCalled();
        });

    it('requiere autenticación antes de consultar el catálogo', async () => {
        guard.canActivate.mockImplementationOnce(() => { throw new UnauthorizedException(); });
        await request(app.getHttpServer()).get('/npc/encantador/bonuses?subTypeEquip=arma').expect(401);
        expect(getBonuses).not.toHaveBeenCalled();
    });
});
