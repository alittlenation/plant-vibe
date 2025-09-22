export function formatTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatDateTime(timestamp: string): string {
  const date = new Date(timestamp);
  return date.toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getMoistureStatus(moisture: number): {
  status: 'OK' | 'DRY' | 'WARNING';
  color: string;
  bgColor: string;
} {
  if (moisture <= 30) {
    return {
      status: 'DRY',
      color: 'text-red-600',
      bgColor: 'bg-red-100',
    };
  } else if (moisture <= 50) {
    return {
      status: 'WARNING',
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
    };
  } else {
    return {
      status: 'OK',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    };
  }
}

export function generateSparkline(points: Array<{ ts: string; value: number }>): string {
  if (points.length === 0) return '';
  
  const width = 200;
  const height = 40;
  const padding = 4;
  
  const values = points.map(p => p.value).filter(v => !isNaN(v));
  if (values.length === 0) return '';
  
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  
  const normalizedValues = values.map(v => 
    height - padding - ((v - min) / range) * (height - 2 * padding)
  );
  
  const stepX = values.length > 1 ? width / (values.length - 1) : 0;
  const pathData = normalizedValues
    .map((y, i) => `${i === 0 ? 'M' : 'L'} ${i * stepX} ${y}`)
    .join(' ');
  
  return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <path d="${pathData}" stroke="#3b82f6" stroke-width="2" fill="none" />
  </svg>`;
}
