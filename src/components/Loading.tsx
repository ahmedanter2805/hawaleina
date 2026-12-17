export function Loading({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="w-9 h-9 rounded-full border-[3.5px] border-[#EFE2CC] border-t-[#8B5E3C] animate-spin" />
      <p className="mt-3.5 text-sm font-medium text-[#6B5B4B]">{message}</p>
    </div>
  );
}
