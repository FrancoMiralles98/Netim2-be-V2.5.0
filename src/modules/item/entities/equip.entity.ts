
import { ItemBase } from './item-base.entity';
import { EQUIP_RULES } from '../config/items-rule.const';
import { BonusInItem, EquipType, PiedrasInItem } from 'netim2-shared';
import { PiedraIdItem } from 'netim2-shared/dist/item/iditems/miscs/piedra-id-item.enum';


export class Equip extends ItemBase {

  constructor(private props: EquipType) {
    super(props);

  }

  get itemLv(): number {
    return this.props.itemLv
  }

  isSpecialItem(): boolean {
    return this.props.especial;
  }

  changeItemLv(itemLv: number): void {
    this.props.itemLv = Math.min(EQUIP_RULES.MAX__NORMAL_ITEM_LV,itemLv)
  }

  isLegendaryItem(): boolean {
    return this.props.legendary;
  }

  applyUpgrade(implicitBonus: BonusInItem[]): void {
    if (!this.canUpgrade()) {
      throw new Error('The item is already at the max level');
    }
    this.props.upgradeLv++;
    this.props.implicitBonus = implicitBonus;
  }

  applyReduceUpgrade(implicitBonus: BonusInItem[]): void {
    if (this.canReduceUpgrade()) {
      throw new Error('The item cannot be reduced further');
    }
    this.props.upgradeLv--;
    this.props.implicitBonus = implicitBonus;
  }

  changeWeightBonus(valor: number): void {
    if (valor < 0) {
      throw new Error('The number cannot be negative.');
    }
    this.props.weight = valor;
  }

  insertStone(stone: PiedrasInItem): void {
    if (!this.canInsertStone()) {
      throw new Error('The item does not have enough space');
    }
    this.props.piedras.push(stone);
  }

  removeLastStone(): PiedrasInItem {
    if (this.props.piedras.length < 1) {
      throw new Error('there are no stones');
    }
    return this.props.piedras.pop()!;
  }

  /** Extrae la primera piedra del catálogo indicado sin alterar las demás. */
  removeStoneByIdItem(idItem: number): PiedrasInItem {
    const index = this.props.piedras.findIndex(stone => stone.idItem === idItem);
    if (index < 0) throw new Error('El equipo no contiene esa piedra');
    return this.props.piedras.splice(index, 1)[0];
  }

  /** Extrae exactamente la piedra engarzada identificada por UUID. */
  removeStoneById(id: string): PiedrasInItem {
    const index = this.props.piedras.findIndex(stone => stone.id === id);
    if (index < 0) throw new Error('El equipo no contiene esa piedra');
    return this.props.piedras.splice(index, 1)[0];
  }

  /** Sustituye una piedra conservando su UUID y la posición del slot. */
  replaceStoneById(id: string, stone: PiedrasInItem): void {
    const index = this.props.piedras.findIndex(entry => entry.id === id);
    if (index < 0 || stone.id !== id) throw new Error('La piedra de reemplazo no coincide con el slot');
    this.props.piedras[index] = stone;
  }

  /** Limpia una sola piedra rota identificada por UUID. */
  cleanBrokenStoneById(id: string): PiedrasInItem {
    const stone = this.props.piedras.find(entry => entry.id === id);
    if (!stone || stone.idItem !== PiedraIdItem.PIEDRA_ROTA) throw new Error('La piedra seleccionada no está rota');
    return this.removeStoneById(id);
  }

  /** Retira todas las piedras rotas y conserva el orden de las piedras válidas. */
  cleanBrokenStones(): void {
    this.props.piedras = this.props.piedras.filter(
      (piedra) => piedra.idItem !== PiedraIdItem.PIEDRA_ROTA,
    );
  }

  canUpgrade(): boolean {
    return this.props.upgradeLv < this.props.upgradeMax;
  }

  canReduceUpgrade(): boolean {
    return this.props.upgradeLv > 0;
  }

  canInsertStone(): boolean {
    return this.supportsStone() && this.hasFreeStoneSlot();
  }

  corruptItem(): void {
    if (this.isCorrupted()) {
      throw new Error('Item is already corrupted');
    }
    this.props.corrupt = true;
  }

  insert6_7Bonus(bonus: BonusInItem[]) {
    if (Object.keys(bonus).length > EQUIP_RULES.MAX_6_7_BONUS) {
      throw new Error(
        `the Max number of bonus is ${EQUIP_RULES.MAX_6_7_BONUS}`,
      );
    }
    this.props.bonus6_7 = bonus;
  }

  insertExplicitBonus(bonus: BonusInItem[]): void {
    if (Object.keys(bonus).length > EQUIP_RULES.MAX_EXPLICIT_BONUS) {
      throw new Error(
        `the Max number of bonus is ${EQUIP_RULES.MAX_EXPLICIT_BONUS}`,
      );
    }
    if (this.isLegendaryItem()) {
      throw new Error('cannot change explicit bonuses on a legendary item.');
    }
    this.props.explicitBonus = bonus;
  }

  insertImplicitCorruptBonus(bonus: BonusInItem[]): void {
    if (!this.isCorrupted()) {
      throw new Error('Item not corrupted');
    }
    this.props.corruptImplicitBonus = bonus;
  }

  insertCorruptExplicitBonus(bonus: BonusInItem[]): void {
    if (!this.isCorrupted()) {
      throw new Error('Item not corrupted');
    }
    if (Object.keys(bonus).length > EQUIP_RULES.MAX_CORRUPT_EXPLICIT_BONUS) {
      throw new Error(
        `the Max number of bonus is ${EQUIP_RULES.MAX_CORRUPT_EXPLICIT_BONUS}`,
      );
    }
    this.props.corruptExplicitBonus = bonus;
  }


  isWeaponItem(): boolean {
    return this.props.type_weapon !== undefined && this.props.sub_type_equip === 'arma';
  }

  private hasFreeStoneSlot(): boolean {
    return this.props.piedras.length < this.props.slot;
  }
  private supportsStone(): boolean {
    return this.props.sub_type_equip === 'arma' || this.props.sub_type_equip === 'armadura';
  }
}
