import { Link } from 'react-router'
import logo from '@/assets/brand/logo.svg'
import logoWhite from '@/assets/brand/logo-white.svg'
import qg1 from '@/assets/brand/qeematech-1.svg'
import qg2 from '@/assets/brand/qeematech-2.svg'
import qg3 from '@/assets/brand/qeematech-3.svg'

/** Stayora logo, 101×60 as in the design; `light` for dark or photo backgrounds. */
export function Logo({ light = false, className }) {
  return (
    <Link to="/" aria-label="Stayora home" className={className}>
      <img src={light ? logoWhite : logo} alt="Stayora" width={101} height={60} className="h-12 w-auto sm:h-[60px]" />
    </Link>
  )
}

/** Qeematech mark from the footer, assembled from its three parts as in Figma (74×40). */
export function QeematechMark() {
  return (
    <span className="relative inline-block h-10 w-[74px] shrink-0" role="img" aria-label="Qeematech">
      <img src={qg2} alt="" className="absolute" style={{ left: 16.36, top: 0, width: 40.887, height: 19.922 }} />
      <img src={qg3} alt="" className="absolute" style={{ left: 0, top: 25.27, width: 73.627, height: 9.827 }} />
      <img src={qg1} alt="" className="absolute" style={{ left: 7.79, top: 37.4, width: 60.81, height: 2.595 }} />
    </span>
  )
}
