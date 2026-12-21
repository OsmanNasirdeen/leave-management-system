export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1.5 text-xs leading-5 text-[#a33c35]">{message}</p>;
}
