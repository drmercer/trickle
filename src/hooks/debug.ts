import { useRouter } from "next/router";

export function useDebug(): boolean {
  const router = useRouter();
  return !!router.query['debug']?.length;
}
