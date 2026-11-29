import logoIcon from "../assets/qarrib-logo-icon.png";

export default function HorizontalLogo({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <img src={logoIcon} alt="" className="h-9 w-9 object-contain" />
      <span className="font-ar text-xl font-extrabold leading-none text-deep-green">قَرِّب</span>
    </div>
  );
}
