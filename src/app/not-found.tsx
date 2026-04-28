import Link from "next/link";
import { Leaf } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-offwhite flex items-center justify-center">
      <div className="text-center space-y-4">
        <div className="w-16 h-16 bg-sage-100 rounded-2xl flex items-center justify-center mx-auto">
          <Leaf className="w-8 h-8 text-sage-400" />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-800">404</h1>
        <p className="text-gray-500">Page not found</p>
        <Link href="/" className="btn-primary inline-flex">Back to Home</Link>
      </div>
    </div>
  );
}
