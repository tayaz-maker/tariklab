// FETRET kabartma haritası: resim işçisi (Web Worker). Harita resimleri burada iner, çözülür ve ham piksele çevrilir;
// ana iş parçacığı yalnız hazır diziyi ekran kartına verir. Resim doğrudan ekran kartına verilirse tarayıcı onu o karede
// çözüp çevirir: yakınlaşırken art arda inen döşemeler telefonda kareyi kaçırıyordu.
self.onmessage = async ({ data: { no, url, kanal } }) => {
  try {
    const y = await fetch(url);
    if (!y.ok) throw new Error(`${url}: ${y.status}`);
    const b = await createImageBitmap(await y.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    const [w, h] = [b.width, b.height];
    const c = new OffscreenCanvas(w, h).getContext("2d", { willReadFrequently: true });
    c.drawImage(b, 0, 0);
    b.close();
    const p = c.getImageData(0, 0, w, h).data;
    let v = new Uint8Array(p.buffer);
    if (kanal === 1) {
      v = new Uint8Array(w * h);
      for (let i = 0; i < v.length; i++) v[i] = p[i * 4];
    }
    self.postMessage({ no, w, h, v }, [v.buffer]);
  } catch (hata) {
    self.postMessage({ no, hata: String(hata?.message ?? hata) });
  }
};
