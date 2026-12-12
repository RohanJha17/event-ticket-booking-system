interface TixoraLogoProps {
  size?: 'sm' | 'md';
}

/**
 * Brand logo image for Tixora served from public/logo.png.
 */
export function TixoraLogo({ size = 'sm' }: TixoraLogoProps) {
  if (size === 'md') {
    return (
      <div className="h-12 flex items-center justify-center overflow-visible">
        <img
          src="/logo.png"
          alt="Tixora Logo"
          className="h-12 w-auto object-contain select-none scale-[1.65]"
        />
      </div>
    );
  }

  return (
    <div className="h-10 flex items-center overflow-visible">
      <img
        src="/logo.png"
        alt="Tixora Logo"
        className="h-10 w-auto object-contain select-none scale-[1.75] origin-left"
      />
    </div>
  );
}
