/*
 * 종이처럼 휘어지는 책장.
 * 쪽을 세로로 잘게 나눠, 바깥 끝부터 차례로 들려 넘어가게 해요. 책등 쪽은 늦게 따라와서 종이가 둥글게 말려요.
 */

const STRIPS = 28;
/** 책등 쪽이 바깥 끝보다 늦는 정도. 클수록 더 부드럽게 휘어요 */
const LAG = 0.85;

export type Curl = {
  /** 0이면 덮인 채, 1이면 다 넘어간 상태 */
  paint: (p: number) => void;
  clear: () => void;
};

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/** 넘길 쪽(source)을 그대로 베껴 조각으로 만들어요. 적은 글과 체크도 함께 보여요 */
export function createCurl(leaf: HTMLElement, cast: HTMLElement, source: HTMLElement): Curl {
  const width = source.offsetWidth;
  const w = width / STRIPS;

  // 보이지 않는 체크·동그라미 입력은 빼요. 이름이 같은 동그라미가 문서에 겹치면 원래 쪽의 선택이 풀려요
  const copy = source.cloneNode(true) as HTMLElement;
  copy.removeAttribute("aria-label");
  copy.removeAttribute("data-page");
  copy.querySelectorAll("input[type=checkbox], input[type=radio]").forEach((el) => el.remove());

  const strips = Array.from({ length: STRIPS }, (_, i) => {
    const strip = document.createElement("div");
    strip.className = "workbook-strip";
    // 조각 사이에 틈이 보이지 않게 조금 겹쳐요
    strip.style.width = `${w + (i < STRIPS - 1 ? 2.5 : 0)}px`;

    const front = copy.cloneNode(true) as HTMLElement;
    front.style.cssText = `position:absolute;margin:0;right:auto;visibility:inherit;box-shadow:none;width:${width}px;left:${-i * w}px`;

    const back = document.createElement("div");
    back.className = "workbook-reverse";
    back.style.backgroundSize = `${width}px auto`;
    back.style.backgroundPosition = `${-i * w}px 0`;

    const shade = document.createElement("div");
    shade.className = "workbook-shade";

    strip.append(front, back, shade);
    return { strip, back, shade };
  });
  leaf.replaceChildren(...strips.map((s) => s.strip));

  const angle = (p: number, s: number) => {
    const t = clamp(p * (1 + LAG) - LAG * (1 - s));
    return Math.PI * t * t * (3 - 2 * t);
  };

  const paint = (p: number) => {
    const xs = [0];
    const zs = [0];
    const angles: number[] = [];
    for (let i = 0; i < STRIPS; i++) {
      const a = angle(p, (i + 0.5) / STRIPS);
      angles.push(a);
      xs.push(xs[i] + w * Math.cos(a));
      zs.push(zs[i] + w * Math.sin(a));
    }
    const end = xs[STRIPS];
    // 뒤집힌 끝자락이 아직 누워 있는 면에 드리우는 그림자
    const flap = clamp(-Math.cos(angles[STRIPS - 1])) * 0.2;
    const dark = (i: number, reverse: boolean) => {
      const bend = Math.sin(angle(p, i / STRIPS));
      if (reverse) return 0.05 + 0.24 * bend;
      return 0.3 * bend * bend + flap * Math.exp(-Math.max(0, end - xs[i]) / (width * 0.07));
    };

    strips.forEach(({ strip, back, shade }, i) => {
      const reverse = angles[i] > Math.PI / 2;
      strip.style.transform = `translate3d(${xs[i]}px,0,${zs[i]}px) rotateY(${-angles[i]}rad)`;
      back.style.visibility = reverse ? "inherit" : "hidden";
      shade.style.background = `linear-gradient(to right, rgb(38 37 33 / ${dark(i, reverse).toFixed(3)}), rgb(38 37 33 / ${dark(i + 1, reverse).toFixed(3)}) ${w}px)`;
    });

    // 책등 왼쪽으로 다 넘어간 장은 남지 않고 사라져요
    (leaf.parentElement as HTMLElement).style.opacity = String(clamp((1 - p) / 0.16));
    // 말린 곳 바로 옆, 아래 쪽에 지는 그림자
    cast.style.transform = `translateX(${Math.max(...xs)}px)`;
    cast.style.opacity = String(clamp(Math.sin(Math.PI * clamp(p)) * 1.6));
  };

  return { paint, clear: () => leaf.replaceChildren() };
}
