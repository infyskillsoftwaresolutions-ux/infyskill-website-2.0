import Image from 'next/image';
import Link from 'next/link';

/** Official InfySkill EduTech Pvt. Ltd. logo (public/images/infyskill-logo.png, 1162×320). */
export default function Logo({ size = 'header' }: { size?: 'header' | 'footer' }) {
  const height = size === 'footer' ? 56 : 50;
  const width = Math.round((height * 1162) / 320);
  return (
    <Link href="/" className="is-logo" aria-label="InfySkill EduTech Pvt. Ltd. — home">
      <Image src="/images/infyskill-logo.png" alt="InfySkill EduTech Pvt. Ltd." width={width} height={height} priority={size === 'header'} />
    </Link>
  );
}
