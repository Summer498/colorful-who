import { VercelRequest, VercelResponse } from '@vercel/node';

const hex = (num: number, len: number) => (Array(len).join('0') + num.toString(16)).slice(-len);
const randomInt = (N:number) => Math.floor(Math.random() * N);

const parseColor = (color: string | string[]) => {
  const _color = (Array.isArray(color)) ? color[0] : color;
  if (_color.match("random") || _color.match("rand") || _color.match("rnd")) {
    const variation = 256;
    return hex(randomInt(variation), 2) + hex(randomInt(variation), 2) + hex(randomInt(variation), 2);
  }
  if (_color.startsWith('(')) {
    const match = _color.match(/\((.*?)\)/);
    if (match) {
      const rgb = match[1].split(',').map(num => parseInt(num, 10));
      return hex(rgb[0], 2) + hex(rgb[1], 2) + hex(rgb[2], 2);
    }
  }
  else if (_color.match(/^([a-fA-F0-9]{6}|[a-fA-F0-9]{3})/)) {
    return _color;
  }
  throw Error([
    `Invalid color format. (You sent: ${color}) `,
    `Please use a `,
    `\t6-digit hexadecimal format (e.g., #ff0000), `,
    `\ta 3-digit shorthand hexadecimal format (e.g., #0f0), `,
    `\tor a decimal RGB format (e.g., (000, 000, 255)).`,
    `\tIn addition, you can use "random"`
  ].join(""));
};

const parseSize = (size: string | string[]) => {
  const _size = (Array.isArray(size)) ? size[0] : size;

  if (_size.match(/^[0-9]+/)) { return size; }
  else { return 127; }  // default size
};

export default function handler(req: VercelRequest, res: VercelResponse) {
  try {
    const size = parseSize(req.query.size);
    const color = parseColor(req.query.color || "000");

    const who_svg = [
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 1792 1792" fill="#${color}">`,
      `\t<path d="M1536 1399q0 109-62.5 187t-150.5 78h-854q-88 0-150.5-78t-62.5-187q0-85 8.5-160.5t31.5-152 58.5-131 94-89 134.5-34.5q131 128 313 128t313-128q76 0 134.5 34.5t94 89 58.5 131 31.5 152 8.5 160.5zm-256-887q0 159-112.5 271.5t-271.5 112.5-271.5-112.5-112.5-271.5 112.5-271.5 271.5-112.5 271.5 112.5 112.5 271.5z"/>`,
      `</svg>`,
    ].join("");
    res.setHeader("Content-Type", "image/svg+xml; charaset=utf-8");

    res.status(200).send(who_svg);
  }
  catch (e: any) {
    res.setHeader("Content-Type", "text");
    res.status(400).send(e.message);
  }
}