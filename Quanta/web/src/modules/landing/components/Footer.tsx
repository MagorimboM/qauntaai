
import { Link } from "react-router";

export default function Footer() {
  return (
    <footer className="mx-auto flex max-w-[1320px] flex-col items-start gap-[34px] px-[18px] py-[55px] md:grid md:min-h-[220px] md:grid-cols-[1fr_auto_1fr] md:items-center md:px-6 md:py-0">
      <Link className="text-xl font-semibold tracking-[-.04em]" to="/">
        QUANTA<span className="text-[#f4e0ad]">.</span>
      </Link>
      <div className="flex flex-wrap gap-x-7 gap-y-[18px] text-[11px] text-[#bdb9ab] md:gap-[30px]">
        <a href="#process">How it works</a>
        <a href="#trades">Trades</a>
        <a href="#story">Our story</a>
        <Link to="/terms">Terms</Link>
        <Link to="/privacy">Privacy</Link>
      </div>
      <p className="font-mono text-[8px] leading-[1.8] text-[#716e67] md:justify-self-end md:text-right">
        © {new Date().getFullYear()} SoftDeck
        <br />
        Perth, Australia
      </p>
    </footer>
  );
}
