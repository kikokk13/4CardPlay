import { CheckCircle2, XCircle, Star, ArrowDownToLine } from "lucide-react";

export function SuccessIcon({ size = 14, className }: { size?: number; className?: string }) {
  return <CheckCircle2 size={size} className={`text-emerald-400 ${className ?? ""}`} />;
}

export function FailureIcon({ size = 14, className }: { size?: number; className?: string }) {
  return <XCircle size={size} className={`text-red-400 ${className ?? ""}`} />;
}

export function QuartetIcon({ size = 14, className }: { size?: number; className?: string }) {
  return <Star size={size} className={`text-yellow-400 fill-yellow-400 ${className ?? ""}`} />;
}

export function DrawIcon({ size = 14, className }: { size?: number; className?: string }) {
  return <ArrowDownToLine size={size} className={`text-blue-300 ${className ?? ""}`} />;
}
