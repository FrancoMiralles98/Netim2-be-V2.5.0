import { Test, TestingModule } from '@nestjs/testing';
import { ItemModule } from '../item.module';
import { ItemService } from '../item.service';

describe('ItemService.rollItemLv', () => {
    let module: TestingModule;
    let items: ItemService;
    beforeAll(async () => {
        module = await Test.createTestingModule({ imports: [ItemModule] }).compile();
        items = module.get(ItemService);
    });
    afterEach(() => jest.restoreAllMocks());
    afterAll(async () => { await module.close(); });

    it.each([0, 0.55, 0.9, 0.999999])('mantiene los niveles de 1 a 100 dentro del rango con una tirada %s', roll => {
        jest.spyOn(Math, 'random').mockReturnValue(roll);
        for (let lvReq = 1; lvReq <= 100; lvReq++) {
            const itemLv = items.rollItemLv(lvReq);
            expect(Number.isInteger(itemLv)).toBe(true);
            expect(itemLv).toBeGreaterThanOrEqual(lvReq);
            expect(itemLv).toBeLessThanOrEqual(100);
        }
    });

    it('recorta los rangos del tier sorteado cuando su mínimo supera la distancia restante', () => {
        jest.spyOn(Math, 'random').mockReturnValue(0.999999);
        expect(items.rollItemLv(90)).toBe(100);
        expect(items.rollItemLv(99)).toBe(100);
    });

    it('admite lvReq 100 o superior sin buscar una configuración inexistente', () => {
        const random = jest.spyOn(Math, 'random');
        expect(items.rollItemLv(100)).toBe(100);
        expect(items.rollItemLv(110)).toBe(110);
        expect(random).not.toHaveBeenCalled();
    });

    it('conserva la bonificación adicional y permite superar el techo normal', () => {
        jest.spyOn(Math, 'random').mockReturnValue(0.999999);
        expect(items.rollItemLv(99, 10)).toBe(110);
        expect(items.rollItemLv(100, 10)).toBe(110);
    });
});
