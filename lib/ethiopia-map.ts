import { geoMercator, geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import countriesAtlas from 'world-atlas/countries-50m.json';
import type { OriginSlug } from '@/lib/origins';

export interface EthiopiaMapPin {
  slug: OriginSlug;
  x: number;
  y: number;
}

export interface EthiopiaMapData {
  viewBox: string;
  width: number;
  height: number;
  pathD: string;
  pins: EthiopiaMapPin[];
}

interface CountryProps {
  name?: string;
}

const MAP_WIDTH = 440;
const MAP_HEIGHT = 400;
const MAP_PADDING = 12;

const REGION_COORDINATES: Record<OriginSlug, [number, number]> = {
  sidamo: [38.5, 6.8],
  guji: [38.9, 5.8],
  yirgacheffe: [38.2, 6.15],
  jimma: [36.83, 7.67],
  limu: [36.9, 8.0],
  harrar: [42.12, 9.31],
  kaffa: [36.25, 7.27],
  nekemte: [36.55, 9.09],
};

function computeEthiopiaMapData(): EthiopiaMapData {
  const topology = countriesAtlas as unknown as Topology<{
    countries: GeometryCollection<CountryProps>;
  }>;

  const countriesGeo = feature(topology, topology.objects.countries);
  const ethiopiaFeature = countriesGeo.features.find(
    (entry) => entry.properties?.name === 'Ethiopia'
  );

  if (!ethiopiaFeature) {
    throw new Error('Ethiopia geometry not found in world-atlas countries-50m dataset.');
  }

  const projection = geoMercator().fitExtent(
    [
      [MAP_PADDING, MAP_PADDING],
      [MAP_WIDTH - MAP_PADDING, MAP_HEIGHT - MAP_PADDING],
    ],
    ethiopiaFeature
  );

  const pathGenerator = geoPath(projection);
  const pathD = pathGenerator(ethiopiaFeature) ?? '';

  const slugs = Object.keys(REGION_COORDINATES) as OriginSlug[];
  const pins: EthiopiaMapPin[] = slugs.map((slug) => {
    const projected = projection(REGION_COORDINATES[slug]);
    const x = projected ? Math.round(projected[0] * 10) / 10 : MAP_WIDTH / 2;
    const y = projected ? Math.round(projected[1] * 10) / 10 : MAP_HEIGHT / 2;
    return { slug, x, y };
  });

  return {
    viewBox: `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`,
    width: MAP_WIDTH,
    height: MAP_HEIGHT,
    pathD,
    pins,
  };
}

let cachedMapData: EthiopiaMapData | null = null;

export function getEthiopiaMapData(): EthiopiaMapData {
  if (!cachedMapData) {
    cachedMapData = computeEthiopiaMapData();
  }
  return cachedMapData;
}
