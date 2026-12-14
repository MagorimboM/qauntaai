/*
 * footer.tsx
 * What it does: the bottom of the landing page with the wordmark, section links and copyright line.
 * What it's for: closes the page and repeats the main section links. The copyright text is a [placeholder].
 */

export default function Footer() {
  return (
    <footer className="mx-auto flex max-w-[1320px] flex-col items-start gap-[34px] px-[18px] py-[55px] md:grid md:min-h-[220px] md:grid-cols-[1fr_auto_1fr] md:items-center md:px-6 md:py-0">
      <a className="text-xl font-semibold tracking-[-.04em]" href="/">
        QUANTA<span className="text-[#f4e0ad]">.</span>
      </a>
      <div className="flex flex-wrap gap-x-7 gap-y-[18px] text-[11px] text-[#a8a496] md:gap-[30px]">
        <a href="#process">How it works</a>
        <a href="#trades">Trades</a>
        <a href="#story">Our story</a>
      </div>
      <p className="font-mono text-[8px] leading-[1.8] text-[#716e67] md:justify-self-end md:text-right">
        © [YEAR] [COMPANY NAME]
        <br />
        [CITY, COUNTRY]
      </p>
    </footer>
  );
}