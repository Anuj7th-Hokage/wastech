import { getSegStreams } from '../../data/api';
import { STREAM_COLORS } from '../../utils/streams';

export function getSegregationColors() {
  return new Map([
    ...getSegStreams().map(({ stream, color }) => [stream, color]),
    ...Object.entries(STREAM_COLORS),
  ]);
}
