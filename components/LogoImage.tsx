import Image from 'next/image';

/** The official logo picture (1162×320) at a given height, for places that aren't a link to the home page. */
export default function LogoImage({ height, priority = true }: { height: number; priority?: boolean }) {
  return <Image src="/images/infyskill-logo.png" alt="InfySkill EduTech Pvt. Ltd." width={Math.round((height * 1162) / 320)} height={height} priority={priority} />;
}
