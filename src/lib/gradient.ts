async function hash(str: string): Promise<number> {
  let sum = 0
  const buffer = await crypto.subtle.digest(
    'SHA-1',
    new TextEncoder().encode(str),
  )

  for (const n of new Uint8Array(buffer)) {
    sum += n
  }

  return sum
}

async function hue(str: string): Promise<number> {
  const n = await hash(str)
  return n % 360
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const saturation = s / 100
  const lightness = l / 100
  const chroma = (1 - Math.abs(2 * lightness - 1)) * saturation
  const intermediate = chroma * (1 - Math.abs(((h / 60) % 2) - 1))
  const match = lightness - chroma / 2

  let red = 0
  let green = 0
  let blue = 0

  if (h < 60) {
    red = chroma
    green = intermediate
  } else if (h < 120) {
    red = intermediate
    green = chroma
  } else if (h < 180) {
    green = chroma
    blue = intermediate
  } else if (h < 240) {
    green = intermediate
    blue = chroma
  } else if (h < 300) {
    red = intermediate
    blue = chroma
  } else {
    red = chroma
    blue = intermediate
  }

  return [
    Math.round((red + match) * 255),
    Math.round((green + match) * 255),
    Math.round((blue + match) * 255),
  ]
}

function rgbToHex(red: number, green: number, blue: number): string {
  return `#${[red, green, blue]
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`
}

export type ProfileGradient = {
  fromColor: string
  toColor: string
}

export async function generateGradient(
  username: string,
): Promise<ProfileGradient> {
  const h = await hue(username)
  const fromColor = rgbToHex(...hslToRgb(h, 95, 50))
  const toColor = rgbToHex(...hslToRgb((h + 120) % 360, 95, 50))

  return { fromColor, toColor }
}
