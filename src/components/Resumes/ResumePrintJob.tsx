import { useEffect, useRef } from "react";
import { Provider } from "react-redux";
import PrintPortal from "@/components/Output/PrintPortal";
import type { PrintStore } from "@/lib/printResume";

// Waits for everything the printed page draws with — webfonts and the
// profile picture — so the PDF isn't captured with fallback fonts or a
// blank photo box.
async function waitForPrintAssets() {
  await document.fonts.ready;
  const images = Array.from(
    document.querySelectorAll<HTMLImageElement>("#print-resume img")
  );
  await Promise.all(
    images.map((img) =>
      img.complete
        ? undefined
        : new Promise<void>((resolve) => {
            img.addEventListener("load", () => resolve(), { once: true });
            img.addEventListener("error", () => resolve(), { once: true });
          })
    )
  );
}

// Mounts the same print portal the editor uses (so the PDF is identical to
// one exported from the editor), opens the browser's print dialog once, and
// reports back when it's closed so the caller can unmount it.
export default function ResumePrintJob({
  store,
  title,
  onDone,
}: {
  store: PrintStore;
  title: string;
  onDone: () => void;
}) {
  // Read through refs so a parent re-render (a new onDone closure) can't
  // restart the effect and open the print dialog a second time.
  const titleRef = useRef(title);
  const onDoneRef = useRef(onDone);
  titleRef.current = title;
  onDoneRef.current = onDone;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      await waitForPrintAssets();
      if (cancelled) return;
      // The browser suggests the document title as the PDF's file name.
      const previousTitle = document.title;
      document.title = titleRef.current;
      window.addEventListener(
        "afterprint",
        () => {
          document.title = previousTitle;
          onDoneRef.current();
        },
        { once: true }
      );
      window.print();
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <Provider store={store}>
      <PrintPortal />
    </Provider>
  );
}
