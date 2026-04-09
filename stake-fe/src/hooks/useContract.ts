import { useMemo } from "react"
import { Abi, Address, WalletClient } from "viem"
import { useChainId, useWalletClient } from "wagmi"
import { getContract } from "../utils/contractHelper"
import { StakeContractAddress } from "../utils/env"
import { stakeAbi } from '../assets/abis/stake'
import { useEthersSigner } from "./useEthersSigner"
import { Contract } from "ethers"
import { useEthersProvider } from "./useEthersProvider"

const erc20Abi = [
  { inputs: [{ name: 'spender', type: 'address' }, { name: 'amount', type: 'uint256' }], name: 'approve', outputs: [{ type: 'bool' }], stateMutability: 'nonpayable', type: 'function' as const },
  { inputs: [], name: 'decimals', outputs: [{ type: 'uint8' }], stateMutability: 'view', type: 'function' as const },
] as const

type UseContractOptions = {
  chainId?: number
}

export function useContract<TAbi extends Abi>(
  addressOrAddressMap?: Address | { [chainId: number]: Address },
  abi?: TAbi,
  options?: UseContractOptions,
) {
  const currentChainId = useChainId()
  const chainId = options?.chainId || currentChainId
  const { data: walletClient } = useWalletClient()

  return useMemo(() => {
    if (!addressOrAddressMap || !abi || !chainId) return null
    let address: Address | undefined
    if (typeof addressOrAddressMap === 'string') address = addressOrAddressMap
    else address = addressOrAddressMap[chainId]
    if (!address) return null
    try {
      return getContract({
        abi,
        address,
        chainId,
        signer: walletClient ?? undefined,
      })
    } catch (error) {
      console.error('Failed to get contract', error)
      return null
    }
  }, [addressOrAddressMap, abi, chainId, walletClient])
}

export const useStakeContract = () => {
  return useContract(StakeContractAddress, stakeAbi as Abi)
}

/** 用于 ERC20 池的 approve，仅当 tokenAddress 有效时返回合约 */
export const useTokenContract = (tokenAddress?: Address | string) => {
  const addr = tokenAddress && tokenAddress !== '0x0000000000000000000000000000000000000000'
    ? (tokenAddress as Address)
    : undefined
  return useContract(addr, erc20Abi as unknown as Abi)
}

// 使用ethersjs实现合约的hook

// 合约写入
export const useStakeWriteContract = () => {
  const signer = useEthersSigner();
  return useMemo(() => {
    if(!signer || !StakeContractAddress) return null;
    return new Contract(StakeContractAddress, stakeAbi, signer);
  },[signer]);
}
// 合约读取
export const useStakeReadContract = () => {
  const provider = useEthersProvider();
  return useMemo(() => {
    if(!provider || !StakeContractAddress) return null;
    return new Contract(StakeContractAddress, stakeAbi, provider);
  }, [provider]);
}

/** 用于 ERC20 池的 approve，仅当 tokenAddress 有效时返回合约 ethers版本 */
export const useTokenContractByEthers = (tokenAddress?: Address | string) => {
  const signer = useEthersSigner();
  return useMemo(() => {
    const addr =
      tokenAddress && tokenAddress !== "0x0000000000000000000000000000000000000000"
        ? (tokenAddress as string)
        : undefined
    if (!signer || !addr) return null
    return new Contract(addr, erc20Abi, signer)
  }, [signer, tokenAddress]);
}