import { typeLabel, WASTE_TYPE_ROWS } from '../../utils/wasteTypes';

export function getSegregationColors() {
  return new Map(WASTE_TYPE_ROWS.flatMap((row) => [
    [row.subtype, row.color],
    [typeLabel(row.type, row.subtype), row.color],
    [row.type, row.color],
  ]));
}
