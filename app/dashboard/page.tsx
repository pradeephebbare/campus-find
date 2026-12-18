import { Board } from "../board";
export default async function Page({ searchParams }: { searchParams: Promise<{msg?:string}> }) {
  return <Board  msg={(await searchParams).msg}/>;
}
