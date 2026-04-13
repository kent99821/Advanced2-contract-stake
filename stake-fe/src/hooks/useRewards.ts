import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAccount, useReadContract } from 'wagmi';
import { formatUnits, zeroAddress  } from 'viem';
import { Pid } from '../utils';
import { addMetaNodeToMetaMask } from '../utils/metamask';
import { stakeAbi } from '../assets/abis/stake';
import { StakeContractAddress } from '../utils/env';

export type RewardsData = {
  pendingReward: string;
  stakedAmount: string;
  lastUpdate: number;
};

type UserData = [bigint, bigint, bigint]; // [stAmount, finishedMetaNode, pendingMetaNode]

type PoolData = [string, bigint, bigint, bigint, bigint, bigint, bigint]; // [stTokenAddress, poolWeight, lastRewardBlock, accMetaNodePerST, stTokenAmount, minDepositAmount, unstakeLockedBlocks]

const useRewards = () => {
  
  const { address, isConnected } = useAccount();
  const [rewardsData, setRewardsData] = useState<RewardsData>({
    pendingReward: '0',
    stakedAmount: '0',
    lastUpdate: 0
  });

  const [poolData, setPoolData] = useState<Record<string, string>>({
    poolWeight: '0',
    lastRewardBlock: '0',
    accMetaNodePerShare: '0'
  });

  const [metaNodeAddress, setMetaNodeAddress] = useState<string>('');

  const {
    data: userData,
    error: userError,
    refetch: refetchUser,
    isFetching: isUserFetching,
  } = useReadContract({
    address: StakeContractAddress as `0x${string}`,
    abi: stakeAbi,
    functionName: 'user',
    args: [BigInt(Pid), address as `0x${string}`],
    query: {
      enabled: isConnected && !!address,
      refetchInterval: 60000,
    },
  })

  const {
    data: stakedAmount,
    error: stakedError,
    refetch: refetchStaked,
    isFetching: isStakedFetching,
  } = useReadContract({
    address: StakeContractAddress as `0x${string}`,
    abi: stakeAbi,
    functionName: 'stakingBalance',
    args: [BigInt(Pid), address as `0x${string}`],
    query: {
      enabled: isConnected && !!address,
      refetchInterval: 60000,
    }
  });

  const {
    data: pool,
    error: poolError,
    refetch: refetchPool,
    isFetching: isPoolFetching,
  } = useReadContract({
    address: StakeContractAddress as `0x${string}`,
    abi: stakeAbi,
    functionName: 'pool',
    args: [BigInt(Pid)],
    query: {
      enabled: isConnected,
      refetchInterval: 60000,
    }
  });
  const {
    data: metaNode,
    error: metaNodeError,
    refetch: refetchMetaNode,
    isFetching: isMetaNodeFetching,
  } = useReadContract({
    address: StakeContractAddress as `0x${string}`,
    abi: stakeAbi,
    functionName: 'MetaNode',
    query: {
      enabled: isConnected,
      refetchInterval: 60000,
    },
  });

  // 初始加载
  useEffect(() => {
    if (!userData || stakedAmount == null) return;
    const user = userData as UserData;
    const staked = stakedAmount as bigint;
    setRewardsData({
      pendingReward: formatUnits(user[2] ?? BigInt(0), 18),
      stakedAmount: formatUnits(staked, 18),
      lastUpdate: Date.now(),
    })
  }, [userData, stakedAmount]);

  useEffect(() => {
    if(!pool) return;

    const p = pool as PoolData;
    setPoolData({
      poolWeight: formatUnits(p[1] ?? BigInt(0), 18),
      lastRewardBlock: formatUnits(p[2] ?? BigInt(0), 18),
      accMetaNodePerShare: formatUnits(p[3] ?? BigInt(0), 18),
      stTokenAmount: formatUnits(p[4] ?? BigInt(0), 18),
      minDepositAmount: formatUnits(p[5] ?? BigInt(0), 18),
      unstakeLockedBlocks: formatUnits(p[6] ?? BigInt(0), 18),
      stTokenAddress: p[0] ?? zeroAddress,
    });
  }, [pool])
  
  const refresh = useCallback(() => {
    refetchUser();
    refetchStaked();
    refetchPool();
    refetchMetaNode();
  }, [refetchUser, refetchStaked, refetchPool, refetchMetaNode]);
  // 添加MetaNode代币到MetaMask
  const addMetaNodeToWallet = useCallback(async () => {
    if (!metaNodeAddress) {
      console.error('MetaNode地址未获取到');
      return false;
    }

    try {
      return await addMetaNodeToMetaMask(metaNodeAddress);
    } catch (error) {
      console.error('添加MetaNode到钱包失败:', error);
      return false;
    }
  }, [metaNodeAddress]);

  const loading = useMemo(
    () => isUserFetching || isStakedFetching || isPoolFetching || isMetaNodeFetching,
    [isUserFetching, isStakedFetching, isPoolFetching, isMetaNodeFetching]
    )
  return {
    rewardsData,
    loading,
    poolData,
    metaNodeAddress,
    refresh,
    addMetaNodeToWallet,
    canClaim: parseFloat(rewardsData.pendingReward) > 0
  };
};

export default useRewards; 