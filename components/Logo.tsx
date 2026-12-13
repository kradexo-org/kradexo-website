export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="596 484 408 398" role="img" aria-label="Kradexo">
      <path fill="#F59E0B" d="M603 490 L742 590 L866 683 L735 770 L603 876 L706 748 L750 684 L706 620 Z" />
      <path fill="#12B5D6" d="M601 537 L641 560 L641 790 L601 828 Z" />
      <path fill="none" stroke="#12B5D6" strokeWidth="36" strokeLinejoin="miter"
        d="M972 506 L808 506 L672 686 L830 846 L972 846 M900 548 L900 596 L852 636 M852 722 L900 722 L958 790" />
    </svg>
  );
}
export function Logo() {
  return (
    <span className="logo"><LogoMark /><span className="wordmark">Kradexo</span></span>
  );
}
