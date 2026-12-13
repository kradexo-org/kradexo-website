import Link from 'next/link';
export default function NotFound() {
  return (<div className="container prose"><h1>Page not found</h1><p>Ye page exist nahi karta.</p><p><Link href="/">Home par jao →</Link></p></div>);
}
