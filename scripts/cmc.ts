import {loadEnvConfig} from '@next/env';
import {createCmcClient} from '../lib/cmc';

loadEnvConfig(process.cwd()); // Loads .env.local / .env in Next.js precedence order.
async function main(){
 const [command,...args]=process.argv.slice(2);
 if(!['check','map','prices'].includes(command||''))throw new Error('Usage: npm run cmc -- check | map [limit] [start] | prices <id,id,...>');
 const key=process.env.CMC_PRO_API_KEY;
 if(!key)throw new Error('Set CMC_PRO_API_KEY in .env.local before running this command.');
 const cmc=createCmcClient(key);
 if(command==='check'){
  const data=await cmc.prices([1]);
  const btc=data.find(item=>item.id===1);
  if(!btc)throw new Error('CoinMarketCap returned no data for ID 1.');
  console.log('CoinMarketCap key check succeeded for Bitcoin (ID 1).');
 }else if(command==='map'){
  const rows=await cmc.map(args[0]===undefined?100:Number(args[0]),args[1]===undefined?1:Number(args[1]));
  for(const {id,name,symbol,slug} of rows)console.log(`${id}\t${name}\t${symbol}\t${slug}`);
 }else{
  if(!args[0]||!/^\d+(,\d+)*$/.test(args[0]))throw new Error('Provide comma-separated numeric IDs, e.g. 1,1027.');
  const result=await cmc.prices(args[0].split(',').map(Number));
  console.log(JSON.stringify(result,null,2));
 }
}
main().catch(error=>{console.error(error instanceof Error?error.message:'CoinMarketCap request failed.');process.exitCode=1});
