import type { $traces } from '@dequanto/utils/$traces';

export namespace DevBookTxTracesData {
    // node index hardhat trace-tx 0x7e586933aab77bff98a356f72688537bd56923ec833ddb7283fbe0a34e069a7d --chain eth --global --json > local/aave.json
    export const result: $traces.TTraceResult = {
        "call": {
            "type": "CALL",
            "gasUsed": "269031",
            "to": "0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2",
            "method": "borrow",
            "args": {
                "asset": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
                "amount": "420000000",
                "interestRateMode": "2",
                "referralCode": 0,
                "onBehalfOf": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768"
            },
            "return": null,
            "abi": {
                "inputs": [
                    {
                        "internalType": "address",
                        "name": "asset",
                        "type": "address"
                    },
                    {
                        "internalType": "uint256",
                        "name": "amount",
                        "type": "uint256"
                    },
                    {
                        "internalType": "uint256",
                        "name": "interestRateMode",
                        "type": "uint256"
                    },
                    {
                        "internalType": "uint16",
                        "name": "referralCode",
                        "type": "uint16"
                    },
                    {
                        "internalType": "address",
                        "name": "onBehalfOf",
                        "type": "address"
                    }
                ],
                "name": "borrow",
                "outputs": [],
                "stateMutability": "nonpayable",
                "type": "function"
            },
            "failed": false,
            "calls": [
                {
                    "type": "DELEGATECALL",
                    "gasUsed": "241729",
                    "to": "0x4295fe69b3e978eb511e4558b4407ad871612fcb",
                    "method": "borrow",
                    "args": {
                        "asset": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
                        "amount": "420000000",
                        "interestRateMode": "2",
                        "referralCode": 0,
                        "onBehalfOf": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768"
                    },
                    "return": null,
                    "abi": {
                        "inputs": [
                            {
                                "internalType": "address",
                                "name": "asset",
                                "type": "address"
                            },
                            {
                                "internalType": "uint256",
                                "name": "amount",
                                "type": "uint256"
                            },
                            {
                                "internalType": "uint256",
                                "name": "interestRateMode",
                                "type": "uint256"
                            },
                            {
                                "internalType": "uint16",
                                "name": "referralCode",
                                "type": "uint16"
                            },
                            {
                                "internalType": "address",
                                "name": "onBehalfOf",
                                "type": "address"
                            }
                        ],
                        "name": "borrow",
                        "outputs": [],
                        "stateMutability": "nonpayable",
                        "type": "function"
                    },
                    "failed": false,
                    "calls": [
                        {
                            "type": "STATICCALL",
                            "gasUsed": "2402",
                            "to": "0x2f39d218133afab8f2b819b1066c7e434ad94e9e",
                            "method": "getPriceOracle",
                            "args": {},
                            "return": "0x54586bE62E3c3580375aE3723C145253060Ca0C2",
                            "abi": {
                                "inputs": [],
                                "name": "getPriceOracle",
                                "outputs": [
                                    {
                                        "internalType": "address",
                                        "name": "",
                                        "type": "address"
                                    }
                                ],
                                "stateMutability": "view",
                                "type": "function"
                            },
                            "failed": false,
                            "calls": [],
                            "input": "0xfca513a8"
                        },
                        {
                            "type": "DELEGATECALL",
                            "gasUsed": "229115",
                            "to": "0x52da0ce88202d1542543598d1e1e27f0d344726a",
                            "method": "0x1e6473f9",
                            "args": null,
                            "return": null,
                            "abi": null,
                            "failed": false,
                            "calls": [
                                {
                                    "type": "STATICCALL",
                                    "gasUsed": "7422",
                                    "to": "0x72e95b8931767c79ba4eee721354d6e99a61d004",
                                    "method": "scaledTotalSupply",
                                    "args": {},
                                    "return": "1883083779507358",
                                    "abi": {
                                        "inputs": [],
                                        "name": "scaledTotalSupply",
                                        "outputs": [
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            }
                                        ],
                                        "stateMutability": "view",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [
                                        {
                                            "type": "DELEGATECALL",
                                            "gasUsed": "2373",
                                            "to": "0xb27c52c7f84819e3157993489741cb60786ae330",
                                            "method": "scaledTotalSupply",
                                            "args": {},
                                            "return": "1883083779507358",
                                            "abi": {
                                                "inputs": [],
                                                "name": "scaledTotalSupply",
                                                "outputs": [
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "",
                                                        "type": "uint256"
                                                    }
                                                ],
                                                "stateMutability": "view",
                                                "type": "function"
                                            },
                                            "failed": false,
                                            "calls": [],
                                            "input": "0xb1bf962d"
                                        }
                                    ],
                                    "input": "0xb1bf962d"
                                },
                                {
                                    "type": "STATICCALL",
                                    "gasUsed": "11416",
                                    "to": "0x98c23e9d8f34fefb1b7bd6a91b7ff122f4e16f5c",
                                    "method": "totalSupply",
                                    "args": {},
                                    "return": "2866630291526542",
                                    "abi": {
                                        "inputs": [],
                                        "name": "totalSupply",
                                        "outputs": [
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            }
                                        ],
                                        "stateMutability": "view",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [
                                        {
                                            "type": "DELEGATECALL",
                                            "gasUsed": "6399",
                                            "to": "0xadc45df3cf1584624c97338bef33363bf5b97ada",
                                            "method": "totalSupply",
                                            "args": {},
                                            "return": "2866630291526542",
                                            "abi": {
                                                "inputs": [],
                                                "name": "totalSupply",
                                                "outputs": [
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "",
                                                        "type": "uint256"
                                                    }
                                                ],
                                                "stateMutability": "view",
                                                "type": "function"
                                            },
                                            "failed": false,
                                            "calls": [
                                                {
                                                    "type": "STATICCALL",
                                                    "gasUsed": "1418",
                                                    "to": "0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2",
                                                    "method": "getReserveNormalizedIncome",
                                                    "args": {
                                                        "asset": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"
                                                    },
                                                    "return": "1197898790674413393378402469",
                                                    "abi": {
                                                        "inputs": [
                                                            {
                                                                "internalType": "address",
                                                                "name": "asset",
                                                                "type": "address"
                                                            }
                                                        ],
                                                        "name": "getReserveNormalizedIncome",
                                                        "outputs": [
                                                            {
                                                                "internalType": "uint256",
                                                                "name": "",
                                                                "type": "uint256"
                                                            }
                                                        ],
                                                        "stateMutability": "view",
                                                        "type": "function"
                                                    },
                                                    "failed": false,
                                                    "calls": [
                                                        {
                                                            "type": "DELEGATECALL",
                                                            "gasUsed": "866",
                                                            "to": "0x4295fe69b3e978eb511e4558b4407ad871612fcb",
                                                            "method": "getReserveNormalizedIncome",
                                                            "args": {
                                                                "asset": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"
                                                            },
                                                            "return": "1197898790674413393378402469",
                                                            "abi": {
                                                                "inputs": [
                                                                    {
                                                                        "internalType": "address",
                                                                        "name": "asset",
                                                                        "type": "address"
                                                                    }
                                                                ],
                                                                "name": "getReserveNormalizedIncome",
                                                                "outputs": [
                                                                    {
                                                                        "internalType": "uint256",
                                                                        "name": "",
                                                                        "type": "uint256"
                                                                    }
                                                                ],
                                                                "stateMutability": "view",
                                                                "type": "function"
                                                            },
                                                            "failed": false,
                                                            "calls": [],
                                                            "input": "0xd15e0053000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48"
                                                        }
                                                    ],
                                                    "input": "0xd15e0053000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48"
                                                }
                                            ],
                                            "input": "0x18160ddd"
                                        }
                                    ],
                                    "input": "0x18160ddd"
                                },
                                {
                                    "type": "CALL",
                                    "gasUsed": "26787",
                                    "to": "0x72e95b8931767c79ba4eee721354d6e99a61d004",
                                    "method": "mint",
                                    "args": {
                                        "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                        "onBehalfOf": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                        "amount": "420000000",
                                        "scaledAmount": "332080975",
                                        "index": "1264751768262659726729893331"
                                    },
                                    "return": "1883084111588333",
                                    "abi": {
                                        "inputs": [
                                            {
                                                "internalType": "address",
                                                "name": "user",
                                                "type": "address"
                                            },
                                            {
                                                "internalType": "address",
                                                "name": "onBehalfOf",
                                                "type": "address"
                                            },
                                            {
                                                "internalType": "uint256",
                                                "name": "amount",
                                                "type": "uint256"
                                            },
                                            {
                                                "internalType": "uint256",
                                                "name": "scaledAmount",
                                                "type": "uint256"
                                            },
                                            {
                                                "internalType": "uint256",
                                                "name": "index",
                                                "type": "uint256"
                                            }
                                        ],
                                        "name": "mint",
                                        "outputs": [
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            }
                                        ],
                                        "stateMutability": "nonpayable",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [
                                        {
                                            "type": "DELEGATECALL",
                                            "gasUsed": "26214",
                                            "to": "0xb27c52c7f84819e3157993489741cb60786ae330",
                                            "method": "mint",
                                            "args": {
                                                "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                "onBehalfOf": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                "amount": "420000000",
                                                "scaledAmount": "332080975",
                                                "index": "1264751768262659726729893331"
                                            },
                                            "return": "1883084111588333",
                                            "abi": {
                                                "inputs": [
                                                    {
                                                        "internalType": "address",
                                                        "name": "user",
                                                        "type": "address"
                                                    },
                                                    {
                                                        "internalType": "address",
                                                        "name": "onBehalfOf",
                                                        "type": "address"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "amount",
                                                        "type": "uint256"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "scaledAmount",
                                                        "type": "uint256"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "index",
                                                        "type": "uint256"
                                                    }
                                                ],
                                                "name": "mint",
                                                "outputs": [
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "",
                                                        "type": "uint256"
                                                    }
                                                ],
                                                "stateMutability": "nonpayable",
                                                "type": "function"
                                            },
                                            "failed": false,
                                            "calls": [
                                                {
                                                    "type": "CALL",
                                                    "gasUsed": "7701",
                                                    "to": "0x8164cc65827dcfe994ab23944cbc90e0aa80bfcb",
                                                    "method": "handleAction",
                                                    "args": {
                                                        "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                        "totalSupply": "1883083779507358",
                                                        "userBalance": "794006707"
                                                    },
                                                    "return": null,
                                                    "abi": {
                                                        "inputs": [
                                                            {
                                                                "internalType": "address",
                                                                "name": "user",
                                                                "type": "address"
                                                            },
                                                            {
                                                                "internalType": "uint256",
                                                                "name": "totalSupply",
                                                                "type": "uint256"
                                                            },
                                                            {
                                                                "internalType": "uint256",
                                                                "name": "userBalance",
                                                                "type": "uint256"
                                                            }
                                                        ],
                                                        "name": "handleAction",
                                                        "outputs": [],
                                                        "stateMutability": "nonpayable",
                                                        "type": "function"
                                                    },
                                                    "failed": false,
                                                    "calls": [
                                                        {
                                                            "type": "DELEGATECALL",
                                                            "gasUsed": "2675",
                                                            "to": "0xe7b67f44ea304dd7f6d215b13686637ff64cd2b2",
                                                            "method": "handleAction",
                                                            "args": {
                                                                "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                                "totalSupply": "1883083779507358",
                                                                "userBalance": "794006707"
                                                            },
                                                            "return": null,
                                                            "abi": {
                                                                "inputs": [
                                                                    {
                                                                        "internalType": "address",
                                                                        "name": "user",
                                                                        "type": "address"
                                                                    },
                                                                    {
                                                                        "internalType": "uint256",
                                                                        "name": "totalSupply",
                                                                        "type": "uint256"
                                                                    },
                                                                    {
                                                                        "internalType": "uint256",
                                                                        "name": "userBalance",
                                                                        "type": "uint256"
                                                                    }
                                                                ],
                                                                "name": "handleAction",
                                                                "outputs": [],
                                                                "stateMutability": "nonpayable",
                                                                "type": "function"
                                                            },
                                                            "failed": false,
                                                            "calls": [],
                                                            "input": "0x31873e2e00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb57680000000000000000000000000000000000000000000000000006b0a79bc2849e000000000000000000000000000000000000000000000000000000002f5394b3"
                                                        }
                                                    ],
                                                    "input": "0x31873e2e00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb57680000000000000000000000000000000000000000000000000006b0a79bc2849e000000000000000000000000000000000000000000000000000000002f5394b3"
                                                },
                                                {
                                                    "type": "EVENT",
                                                    "to": "0x72e95b8931767c79ba4eee721354d6e99a61d004",
                                                    "method": "Transfer",
                                                    "args": {
                                                        "from": "0x0000000000000000000000000000000000000000",
                                                        "to": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                        "value": "422494226"
                                                    },
                                                    "abi": {
                                                        "anonymous": false,
                                                        "inputs": [
                                                            {
                                                                "indexed": true,
                                                                "internalType": "address",
                                                                "name": "from",
                                                                "type": "address"
                                                            },
                                                            {
                                                                "indexed": true,
                                                                "internalType": "address",
                                                                "name": "to",
                                                                "type": "address"
                                                            },
                                                            {
                                                                "indexed": false,
                                                                "internalType": "uint256",
                                                                "name": "value",
                                                                "type": "uint256"
                                                            }
                                                        ],
                                                        "name": "Transfer",
                                                        "type": "event"
                                                    },
                                                    "topics": [
                                                        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
                                                        "0x0000000000000000000000000000000000000000000000000000000000000000",
                                                        "0x00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
                                                    ],
                                                    "data": "0x00000000000000000000000000000000000000000000000000000000192ec012",
                                                    "input": "0x00000000000000000000000000000000000000000000000000000000192ec012",
                                                    "gasUsed": null,
                                                    "return": null,
                                                    "failed": false,
                                                    "calls": []
                                                },
                                                {
                                                    "type": "EVENT",
                                                    "to": "0x72e95b8931767c79ba4eee721354d6e99a61d004",
                                                    "method": "Mint",
                                                    "args": {
                                                        "caller": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                        "onBehalfOf": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                        "value": "422494226",
                                                        "balanceIncrease": "2494225",
                                                        "index": "1264751768262659726729893331"
                                                    },
                                                    "abi": {
                                                        "anonymous": false,
                                                        "inputs": [
                                                            {
                                                                "indexed": true,
                                                                "internalType": "address",
                                                                "name": "caller",
                                                                "type": "address"
                                                            },
                                                            {
                                                                "indexed": true,
                                                                "internalType": "address",
                                                                "name": "onBehalfOf",
                                                                "type": "address"
                                                            },
                                                            {
                                                                "indexed": false,
                                                                "internalType": "uint256",
                                                                "name": "value",
                                                                "type": "uint256"
                                                            },
                                                            {
                                                                "indexed": false,
                                                                "internalType": "uint256",
                                                                "name": "balanceIncrease",
                                                                "type": "uint256"
                                                            },
                                                            {
                                                                "indexed": false,
                                                                "internalType": "uint256",
                                                                "name": "index",
                                                                "type": "uint256"
                                                            }
                                                        ],
                                                        "name": "Mint",
                                                        "type": "event"
                                                    },
                                                    "topics": [
                                                        "0x458f5fa412d0f69b08dd84872b0215675cc67bc1d5b6fd93300a1c3878b86196",
                                                        "0x00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768",
                                                        "0x00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
                                                    ],
                                                    "data": "0x00000000000000000000000000000000000000000000000000000000192ec0120000000000000000000000000000000000000000000000000000000000260f11000000000000000000000000000000000000000004162d9abd81df5a6fe955d3",
                                                    "input": "0x00000000000000000000000000000000000000000000000000000000192ec0120000000000000000000000000000000000000000000000000000000000260f11000000000000000000000000000000000000000004162d9abd81df5a6fe955d3",
                                                    "gasUsed": null,
                                                    "return": null,
                                                    "failed": false,
                                                    "calls": []
                                                }
                                            ],
                                            "input": "0x9ceeaca700000000000000000000000041794b20f4805dd2cebbc8689705208d3beb576800000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768000000000000000000000000000000000000000000000000000000001908b1000000000000000000000000000000000000000000000000000000000013cb274f000000000000000000000000000000000000000004162d9abd81df5a6fe955d3"
                                        }
                                    ],
                                    "input": "0x9ceeaca700000000000000000000000041794b20f4805dd2cebbc8689705208d3beb576800000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768000000000000000000000000000000000000000000000000000000001908b1000000000000000000000000000000000000000000000000000000000013cb274f000000000000000000000000000000000000000004162d9abd81df5a6fe955d3"
                                },
                                {
                                    "type": "STATICCALL",
                                    "gasUsed": "5705",
                                    "to": "0x9ec6f08190dea04a54f8afc53db96134e5e3fdfb",
                                    "method": "calculateInterestRates",
                                    "args": {
                                        "params": {
                                            "unbacked": "1922717",
                                            "liquidityAdded": "0",
                                            "liquidityTaken": "420000000",
                                            "totalDebt": "2381633959918664",
                                            "reserveFactor": "1000",
                                            "reserve": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
                                            "usingVirtualBalance": true,
                                            "virtualUnderlyingBalance": "485014228408580"
                                        }
                                    },
                                    "return": {
                                        "out0": "33016224988912294077537803",
                                        "out1": "44155440872090630399861458"
                                    },
                                    "abi": {
                                        "inputs": [
                                            {
                                                "components": [
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "unbacked",
                                                        "type": "uint256"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "liquidityAdded",
                                                        "type": "uint256"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "liquidityTaken",
                                                        "type": "uint256"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "totalDebt",
                                                        "type": "uint256"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "reserveFactor",
                                                        "type": "uint256"
                                                    },
                                                    {
                                                        "internalType": "address",
                                                        "name": "reserve",
                                                        "type": "address"
                                                    },
                                                    {
                                                        "internalType": "bool",
                                                        "name": "usingVirtualBalance",
                                                        "type": "bool"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "virtualUnderlyingBalance",
                                                        "type": "uint256"
                                                    }
                                                ],
                                                "internalType": "struct DataTypes.CalculateInterestRatesParams",
                                                "name": "params",
                                                "type": "tuple"
                                            }
                                        ],
                                        "name": "calculateInterestRates",
                                        "outputs": [
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            },
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            }
                                        ],
                                        "stateMutability": "view",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [],
                                    "input": "0xb90db31b00000000000000000000000000000000000000000000000000000000001d569d0000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000001908b100000000000000000000000000000000000000000000000000000876155e2a7c4800000000000000000000000000000000000000000000000000000000000003e8000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000000000000000000000000000000000000000000010000000000000000000000000000000000000000000000000001b91e2ccb9904"
                                },
                                {
                                    "type": "EVENT",
                                    "to": "0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2",
                                    "method": "ReserveDataUpdated",
                                    "args": {
                                        "reserve": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
                                        "liquidityRate": "33016224988912294077537803",
                                        "stableBorrowRate": "0",
                                        "variableBorrowRate": "44155440872090630399861458",
                                        "liquidityIndex": "1197898790674413393378402469",
                                        "variableBorrowIndex": "1264751768262659726729893331"
                                    },
                                    "abi": {
                                        "anonymous": false,
                                        "inputs": [
                                            {
                                                "indexed": true,
                                                "internalType": "address",
                                                "name": "reserve",
                                                "type": "address"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "uint256",
                                                "name": "liquidityRate",
                                                "type": "uint256"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "uint256",
                                                "name": "stableBorrowRate",
                                                "type": "uint256"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "uint256",
                                                "name": "variableBorrowRate",
                                                "type": "uint256"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "uint256",
                                                "name": "liquidityIndex",
                                                "type": "uint256"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "uint256",
                                                "name": "variableBorrowIndex",
                                                "type": "uint256"
                                            }
                                        ],
                                        "name": "ReserveDataUpdated",
                                        "type": "event"
                                    },
                                    "topics": [
                                        "0x804c9b842b2748a22bb64b345453a3de7ca54a6ca45ce00d415894979e22897a",
                                        "0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48"
                                    ],
                                    "data": "0x0000000000000000000000000000000000000000001b4f75249c76b015021e0b00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002486473efbbe3bf7ae22d2000000000000000000000000000000000000000003dee0ef903790ffc0ede0a5000000000000000000000000000000000000000004162d9abd81df5a6fe955d3",
                                    "input": "0x0000000000000000000000000000000000000000001b4f75249c76b015021e0b00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000002486473efbbe3bf7ae22d2000000000000000000000000000000000000000003dee0ef903790ffc0ede0a5000000000000000000000000000000000000000004162d9abd81df5a6fe955d3",
                                    "gasUsed": null,
                                    "return": null,
                                    "failed": false,
                                    "calls": []
                                },
                                {
                                    "type": "CALL",
                                    "gasUsed": "44622",
                                    "to": "0x98c23e9d8f34fefb1b7bd6a91b7ff122f4e16f5c",
                                    "method": "transferUnderlyingTo",
                                    "args": {
                                        "target": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                        "amount": "420000000"
                                    },
                                    "return": null,
                                    "abi": {
                                        "inputs": [
                                            {
                                                "internalType": "address",
                                                "name": "target",
                                                "type": "address"
                                            },
                                            {
                                                "internalType": "uint256",
                                                "name": "amount",
                                                "type": "uint256"
                                            }
                                        ],
                                        "name": "transferUnderlyingTo",
                                        "outputs": [],
                                        "stateMutability": "nonpayable",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [
                                        {
                                            "type": "DELEGATECALL",
                                            "gasUsed": "44102",
                                            "to": "0xadc45df3cf1584624c97338bef33363bf5b97ada",
                                            "method": "transferUnderlyingTo",
                                            "args": {
                                                "target": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                "amount": "420000000"
                                            },
                                            "return": null,
                                            "abi": {
                                                "inputs": [
                                                    {
                                                        "internalType": "address",
                                                        "name": "target",
                                                        "type": "address"
                                                    },
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "amount",
                                                        "type": "uint256"
                                                    }
                                                ],
                                                "name": "transferUnderlyingTo",
                                                "outputs": [],
                                                "stateMutability": "nonpayable",
                                                "type": "function"
                                            },
                                            "failed": false,
                                            "calls": [
                                                {
                                                    "type": "CALL",
                                                    "gasUsed": "40652",
                                                    "to": "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
                                                    "method": "transfer",
                                                    "args": {
                                                        "to": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                        "value": "420000000"
                                                    },
                                                    "return": true,
                                                    "abi": {
                                                        "inputs": [
                                                            {
                                                                "internalType": "address",
                                                                "name": "to",
                                                                "type": "address"
                                                            },
                                                            {
                                                                "internalType": "uint256",
                                                                "name": "value",
                                                                "type": "uint256"
                                                            }
                                                        ],
                                                        "name": "transfer",
                                                        "outputs": [
                                                            {
                                                                "internalType": "bool",
                                                                "name": "",
                                                                "type": "bool"
                                                            }
                                                        ],
                                                        "stateMutability": "nonpayable",
                                                        "type": "function"
                                                    },
                                                    "failed": false,
                                                    "calls": [
                                                        {
                                                            "type": "DELEGATECALL",
                                                            "gasUsed": "33363",
                                                            "to": "0x43506849d7c04f9138d1a2050bbf3a0c054402dd",
                                                            "method": "transfer",
                                                            "args": {
                                                                "to": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                                "value": "420000000"
                                                            },
                                                            "return": true,
                                                            "abi": {
                                                                "inputs": [
                                                                    {
                                                                        "internalType": "address",
                                                                        "name": "to",
                                                                        "type": "address"
                                                                    },
                                                                    {
                                                                        "internalType": "uint256",
                                                                        "name": "value",
                                                                        "type": "uint256"
                                                                    }
                                                                ],
                                                                "name": "transfer",
                                                                "outputs": [
                                                                    {
                                                                        "internalType": "bool",
                                                                        "name": "",
                                                                        "type": "bool"
                                                                    }
                                                                ],
                                                                "stateMutability": "nonpayable",
                                                                "type": "function"
                                                            },
                                                            "failed": false,
                                                            "calls": [
                                                                {
                                                                    "type": "EVENT",
                                                                    "to": "0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
                                                                    "method": "Transfer",
                                                                    "args": {
                                                                        "from": "0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c",
                                                                        "to": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                                                        "value": "420000000"
                                                                    },
                                                                    "abi": {
                                                                        "anonymous": false,
                                                                        "inputs": [
                                                                            {
                                                                                "indexed": true,
                                                                                "internalType": "address",
                                                                                "name": "from",
                                                                                "type": "address"
                                                                            },
                                                                            {
                                                                                "indexed": true,
                                                                                "internalType": "address",
                                                                                "name": "to",
                                                                                "type": "address"
                                                                            },
                                                                            {
                                                                                "indexed": false,
                                                                                "internalType": "uint256",
                                                                                "name": "value",
                                                                                "type": "uint256"
                                                                            }
                                                                        ],
                                                                        "name": "Transfer",
                                                                        "type": "event"
                                                                    },
                                                                    "topics": [
                                                                        "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
                                                                        "0x00000000000000000000000098c23e9d8f34fefb1b7bd6a91b7ff122f4e16f5c",
                                                                        "0x00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
                                                                    ],
                                                                    "data": "0x000000000000000000000000000000000000000000000000000000001908b100",
                                                                    "input": "0x000000000000000000000000000000000000000000000000000000001908b100",
                                                                    "gasUsed": null,
                                                                    "return": null,
                                                                    "failed": false,
                                                                    "calls": []
                                                                }
                                                            ],
                                                            "input": "0xa9059cbb00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768000000000000000000000000000000000000000000000000000000001908b100"
                                                        }
                                                    ],
                                                    "input": "0xa9059cbb00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768000000000000000000000000000000000000000000000000000000001908b100"
                                                }
                                            ],
                                            "input": "0x4efecaa500000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768000000000000000000000000000000000000000000000000000000001908b100"
                                        }
                                    ],
                                    "input": "0x4efecaa500000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768000000000000000000000000000000000000000000000000000000001908b100"
                                },
                                {
                                    "type": "STATICCALL",
                                    "gasUsed": "20919",
                                    "to": "0x54586be62e3c3580375ae3723c145253060ca0c2",
                                    "method": "getAssetPrice",
                                    "args": {
                                        "asset": "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2"
                                    },
                                    "return": "152085000000",
                                    "abi": {
                                        "inputs": [
                                            {
                                                "internalType": "address",
                                                "name": "asset",
                                                "type": "address"
                                            }
                                        ],
                                        "name": "getAssetPrice",
                                        "outputs": [
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            }
                                        ],
                                        "stateMutability": "view",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [
                                        {
                                            "type": "STATICCALL",
                                            "gasUsed": "15397",
                                            "to": "0x5424384b256154046e9667ddfaaa5e550145215e",
                                            "method": "latestAnswer",
                                            "args": {},
                                            "return": "152085000000",
                                            "abi": {
                                                "inputs": [],
                                                "name": "latestAnswer",
                                                "outputs": [
                                                    {
                                                        "internalType": "int256",
                                                        "name": "",
                                                        "type": "int256"
                                                    }
                                                ],
                                                "stateMutability": "view",
                                                "type": "function"
                                            },
                                            "failed": false,
                                            "calls": [
                                                {
                                                    "type": "STATICCALL",
                                                    "gasUsed": "7901",
                                                    "to": "0x7c7fdfca295a787ded12bb5c1a49a8d2cc20e3f8",
                                                    "method": "latestAnswer",
                                                    "args": {},
                                                    "return": "152085000000",
                                                    "abi": {
                                                        "inputs": [],
                                                        "name": "latestAnswer",
                                                        "outputs": [
                                                            {
                                                                "internalType": "int256",
                                                                "name": "",
                                                                "type": "int256"
                                                            }
                                                        ],
                                                        "stateMutability": "view",
                                                        "type": "function"
                                                    },
                                                    "failed": false,
                                                    "calls": [],
                                                    "input": "0x50d25bcd"
                                                }
                                            ],
                                            "input": "0x50d25bcd"
                                        }
                                    ],
                                    "input": "0xb3596f07000000000000000000000000c02aaa39b223fe8d0a0e5c4f27ead9083c756cc2"
                                },
                                {
                                    "type": "STATICCALL",
                                    "gasUsed": "5185",
                                    "to": "0x4d5f47fa6a74757f35c14fd3a6ef8e3c9bc514e8",
                                    "method": "scaledBalanceOf",
                                    "args": {
                                        "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768"
                                    },
                                    "return": "1596688462566697316",
                                    "abi": {
                                        "inputs": [
                                            {
                                                "internalType": "address",
                                                "name": "user",
                                                "type": "address"
                                            }
                                        ],
                                        "name": "scaledBalanceOf",
                                        "outputs": [
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            }
                                        ],
                                        "stateMutability": "view",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [
                                        {
                                            "type": "DELEGATECALL",
                                            "gasUsed": "2665",
                                            "to": "0xadc45df3cf1584624c97338bef33363bf5b97ada",
                                            "method": "scaledBalanceOf",
                                            "args": {
                                                "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768"
                                            },
                                            "return": "1596688462566697316",
                                            "abi": {
                                                "inputs": [
                                                    {
                                                        "internalType": "address",
                                                        "name": "user",
                                                        "type": "address"
                                                    }
                                                ],
                                                "name": "scaledBalanceOf",
                                                "outputs": [
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "",
                                                        "type": "uint256"
                                                    }
                                                ],
                                                "stateMutability": "view",
                                                "type": "function"
                                            },
                                            "failed": false,
                                            "calls": [],
                                            "input": "0x1da24f3e00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
                                        }
                                    ],
                                    "input": "0x1da24f3e00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
                                },
                                {
                                    "type": "STATICCALL",
                                    "gasUsed": "26117",
                                    "to": "0x54586be62e3c3580375ae3723c145253060ca0c2",
                                    "method": "getAssetPrice",
                                    "args": {
                                        "asset": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48"
                                    },
                                    "return": "99986000",
                                    "abi": {
                                        "inputs": [
                                            {
                                                "internalType": "address",
                                                "name": "asset",
                                                "type": "address"
                                            }
                                        ],
                                        "name": "getAssetPrice",
                                        "outputs": [
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            }
                                        ],
                                        "stateMutability": "view",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [
                                        {
                                            "type": "STATICCALL",
                                            "gasUsed": "20595",
                                            "to": "0x3f73f03aa83b2a48ed27e964ed0fdb590332095b",
                                            "method": "latestAnswer",
                                            "args": {},
                                            "return": "99986000",
                                            "abi": {
                                                "inputs": [],
                                                "name": "latestAnswer",
                                                "outputs": [
                                                    {
                                                        "internalType": "int256",
                                                        "name": "",
                                                        "type": "int256"
                                                    }
                                                ],
                                                "stateMutability": "view",
                                                "type": "function"
                                            },
                                            "failed": false,
                                            "calls": [
                                                {
                                                    "type": "STATICCALL",
                                                    "gasUsed": "15397",
                                                    "to": "0xea674bbc33ae708bc9eb4ba348b04e4eb55b496b",
                                                    "method": "latestAnswer",
                                                    "args": {},
                                                    "return": "99986000",
                                                    "abi": {
                                                        "inputs": [],
                                                        "name": "latestAnswer",
                                                        "outputs": [
                                                            {
                                                                "internalType": "int256",
                                                                "name": "",
                                                                "type": "int256"
                                                            }
                                                        ],
                                                        "stateMutability": "view",
                                                        "type": "function"
                                                    },
                                                    "failed": false,
                                                    "calls": [
                                                        {
                                                            "type": "STATICCALL",
                                                            "gasUsed": "7901",
                                                            "to": "0xcc31418a98f7afc4a9e2f8ea8fa6cbd4dbb4c9f7",
                                                            "method": "latestAnswer",
                                                            "args": {},
                                                            "return": "99986000",
                                                            "abi": {
                                                                "inputs": [],
                                                                "name": "latestAnswer",
                                                                "outputs": [
                                                                    {
                                                                        "internalType": "int256",
                                                                        "name": "",
                                                                        "type": "int256"
                                                                    }
                                                                ],
                                                                "stateMutability": "view",
                                                                "type": "function"
                                                            },
                                                            "failed": false,
                                                            "calls": [],
                                                            "input": "0x50d25bcd"
                                                        }
                                                    ],
                                                    "input": "0x50d25bcd"
                                                }
                                            ],
                                            "input": "0x50d25bcd"
                                        }
                                    ],
                                    "input": "0xb3596f07000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48"
                                },
                                {
                                    "type": "STATICCALL",
                                    "gasUsed": "1185",
                                    "to": "0x72e95b8931767c79ba4eee721354d6e99a61d004",
                                    "method": "scaledBalanceOf",
                                    "args": {
                                        "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768"
                                    },
                                    "return": "1126087682",
                                    "abi": {
                                        "inputs": [
                                            {
                                                "internalType": "address",
                                                "name": "user",
                                                "type": "address"
                                            }
                                        ],
                                        "name": "scaledBalanceOf",
                                        "outputs": [
                                            {
                                                "internalType": "uint256",
                                                "name": "",
                                                "type": "uint256"
                                            }
                                        ],
                                        "stateMutability": "view",
                                        "type": "function"
                                    },
                                    "failed": false,
                                    "calls": [
                                        {
                                            "type": "DELEGATECALL",
                                            "gasUsed": "665",
                                            "to": "0xb27c52c7f84819e3157993489741cb60786ae330",
                                            "method": "scaledBalanceOf",
                                            "args": {
                                                "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768"
                                            },
                                            "return": "1126087682",
                                            "abi": {
                                                "inputs": [
                                                    {
                                                        "internalType": "address",
                                                        "name": "user",
                                                        "type": "address"
                                                    }
                                                ],
                                                "name": "scaledBalanceOf",
                                                "outputs": [
                                                    {
                                                        "internalType": "uint256",
                                                        "name": "",
                                                        "type": "uint256"
                                                    }
                                                ],
                                                "stateMutability": "view",
                                                "type": "function"
                                            },
                                            "failed": false,
                                            "calls": [],
                                            "input": "0x1da24f3e00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
                                        }
                                    ],
                                    "input": "0x1da24f3e00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
                                },
                                {
                                    "type": "EVENT",
                                    "to": "0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2",
                                    "method": "Borrow",
                                    "args": {
                                        "reserve": "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
                                        "user": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                        "onBehalfOf": "0x41794B20F4805dD2cEBbC8689705208D3BEb5768",
                                        "amount": "420000000",
                                        "interestRateMode": 2,
                                        "borrowRate": "44155440872090630399861458",
                                        "referralCode": 0
                                    },
                                    "abi": {
                                        "anonymous": false,
                                        "inputs": [
                                            {
                                                "indexed": true,
                                                "internalType": "address",
                                                "name": "reserve",
                                                "type": "address"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "address",
                                                "name": "user",
                                                "type": "address"
                                            },
                                            {
                                                "indexed": true,
                                                "internalType": "address",
                                                "name": "onBehalfOf",
                                                "type": "address"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "uint256",
                                                "name": "amount",
                                                "type": "uint256"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "enum DataTypes.InterestRateMode",
                                                "name": "interestRateMode",
                                                "type": "uint8"
                                            },
                                            {
                                                "indexed": false,
                                                "internalType": "uint256",
                                                "name": "borrowRate",
                                                "type": "uint256"
                                            },
                                            {
                                                "indexed": true,
                                                "internalType": "uint16",
                                                "name": "referralCode",
                                                "type": "uint16"
                                            }
                                        ],
                                        "name": "Borrow",
                                        "type": "event"
                                    },
                                    "topics": [
                                        "0xb3d084820fb1a9decffb176436bd02558d15fac9b0ddfed8c465bc7359d7dce0",
                                        "0x000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48",
                                        "0x00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768",
                                        "0x0000000000000000000000000000000000000000000000000000000000000000"
                                    ],
                                    "data": "0x00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768000000000000000000000000000000000000000000000000000000001908b10000000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000002486473efbbe3bf7ae22d2",
                                    "input": "0x00000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768000000000000000000000000000000000000000000000000000000001908b10000000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000002486473efbbe3bf7ae22d2",
                                    "gasUsed": null,
                                    "return": null,
                                    "failed": false,
                                    "calls": []
                                }
                            ],
                            "input": "0x1e6473f9000000000000000000000000000000000000000000000000000000000000003400000000000000000000000000000000000000000000000000000000000000360000000000000000000000000000000000000000000000000000000000000037fac32e0e9729c155eac205e2e01553ed1097c61aa8bb788c987065e6e1f2db43000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb4800000000000000000000000041794b20f4805dd2cebbc8689705208d3beb576800000000000000000000000041794b20f4805dd2cebbc8689705208d3beb57680000000000000000000000009ec6f08190dea04a54f8afc53db96134e5e3fdfb000000000000000000000000000000000000000000000000000000001908b10000000000000000000000000000000000000000000000000000000000000000020000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000100000000000000000000000054586be62e3c3580375ae3723c145253060ca0c20000000000000000000000000000000000000000000000000000000000000000"
                        }
                    ],
                    "input": "0xa415bcad000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000001908b1000000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000000000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
                }
            ],
            "input": "0xa415bcad000000000000000000000000a0b86991c6218b36c1d19d4a2e9eb0ce3606eb48000000000000000000000000000000000000000000000000000000001908b1000000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000000000000000000000000000041794b20f4805dd2cebbc8689705208d3beb5768"
        },
        "formatted": " 0x8787__a4e2.borrow(asset: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48, amount: 420000000, interestRateMode: 2, referralCode: 0, onBehalfOf: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768) \n  delegatecall 0x4295__2fcb.borrow(asset: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48, amount: 420000000, interestRateMode: 2, referralCode: 0, onBehalfOf: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768)\n    staticcall 0x2f39__4e9e.getPriceOracle(): 0x54586bE62E3c3580375aE3723C145253060Ca0C2\n    delegatecall 0x52da0ce88202d1542543598d1e1e27f0d344726a 0x1e6473f9 calldata=0x1e6473f900000000...0000000000\n      staticcall 0x72e9__d004.scaledTotalSupply(): 1883083779507358\n        delegatecall 0xb27c__e330.scaledTotalSupply(): 1883083779507358\n      staticcall 0x98c2__6f5c.totalSupply(): 2866630291526542\n        delegatecall 0xadc4__7ada.totalSupply(): 2866630291526542\n          staticcall 0x8787__a4e2.getReserveNormalizedIncome(asset: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48): 1197898790674413393378402469\n            delegatecall 0x4295__2fcb.getReserveNormalizedIncome(asset: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48): 1197898790674413393378402469\n      call 0x72e9__d004.mint(user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, onBehalfOf: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, amount: 420000000, scaledAmount: 332080975, index: 1264751768262659726729893331): 1883084111588333\n        delegatecall 0xb27c__e330.mint(user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, onBehalfOf: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, amount: 420000000, scaledAmount: 332080975, index: 1264751768262659726729893331): 1883084111588333\n          call 0x8164__bfcb.handleAction(user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, totalSupply: 1883083779507358, userBalance: 794006707)\n            delegatecall 0xe7b6__d2b2.handleAction(user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, totalSupply: 1883083779507358, userBalance: 794006707)\n          event Transfer(from: 0x0000000000000000000000000000000000000000, to: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, value: 422494226)\n          event Mint(caller: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, onBehalfOf: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, value: 422494226, balanceIncrease: 2494225, index: 1264751768262659726729893331)\n      staticcall 0x9ec6__fdfb.calculateInterestRates(params: { unbacked: 1922717, liquidityAdded: 0, liquidityTaken: 420000000, totalDebt: 2381633959918664, reserveFactor: 1000, reserve: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48, usingVirtualBalance: true, virtualUnderlyingBalance: 485014228408580 }): out0: 33016224988912294077537803, out1: 44155440872090630399861458\n      event ReserveDataUpdated(reserve: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48, liquidityRate: 33016224988912294077537803, stableBorrowRate: 0, variableBorrowRate: 44155440872090630399861458, liquidityIndex: 1197898790674413393378402469, variableBorrowIndex: 1264751768262659726729893331)\n      call 0x98c2__6f5c.transferUnderlyingTo(target: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, amount: 420000000)\n        delegatecall 0xadc4__7ada.transferUnderlyingTo(target: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, amount: 420000000)\n          call 0xa0b8__eb48.transfer(to: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, value: 420000000): true\n            delegatecall 0x4350__02dd.transfer(to: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, value: 420000000): true\n              event Transfer(from: 0x98C23E9d8f34FEFb1B7BD6a91B7FF122F4e16F5c, to: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, value: 420000000)\n      staticcall 0x5458__a0c2.getAssetPrice(asset: 0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2): 152085000000\n        staticcall 0x5424__215e.latestAnswer(): 152085000000\n          staticcall 0x7c7f__e3f8.latestAnswer(): 152085000000\n      staticcall 0x4d5f__14e8.scaledBalanceOf(user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768): 1596688462566697316\n        delegatecall 0xadc4__7ada.scaledBalanceOf(user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768): 1596688462566697316\n      staticcall 0x5458__a0c2.getAssetPrice(asset: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48): 99986000\n        staticcall 0x3f73__095b.latestAnswer(): 99986000\n          staticcall 0xea67__496b.latestAnswer(): 99986000\n            staticcall 0xcc31__c9f7.latestAnswer(): 99986000\n      staticcall 0x72e9__d004.scaledBalanceOf(user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768): 1126087682\n        delegatecall 0xb27c__e330.scaledBalanceOf(user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768): 1126087682\n      event Borrow(reserve: 0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48, user: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, onBehalfOf: 0x41794B20F4805dD2cEBbC8689705208D3BEb5768, amount: 420000000, interestRateMode: 2, borrowRate: 44155440872090630399861458, referralCode: 0)\n\n\n0x2f39d218133afab8f2b819b1066c7e434ad94e9e <=> 0x2f39__4e9e\n0x3f73f03aa83b2a48ed27e964ed0fdb590332095b <=> 0x3f73__095b\n0x4295fe69b3e978eb511e4558b4407ad871612fcb <=> 0x4295__2fcb\n0x43506849d7c04f9138d1a2050bbf3a0c054402dd <=> 0x4350__02dd\n0x4d5f47fa6a74757f35c14fd3a6ef8e3c9bc514e8 <=> 0x4d5f__14e8\n0x5424384b256154046e9667ddfaaa5e550145215e <=> 0x5424__215e\n0x54586be62e3c3580375ae3723c145253060ca0c2 <=> 0x5458__a0c2\n0x72e95b8931767c79ba4eee721354d6e99a61d004 <=> 0x72e9__d004\n0x7c7fdfca295a787ded12bb5c1a49a8d2cc20e3f8 <=> 0x7c7f__e3f8\n0x8164cc65827dcfe994ab23944cbc90e0aa80bfcb <=> 0x8164__bfcb\n0x87870bca3f3fd6335c3f4ce8392d69350b4fa4e2 <=> 0x8787__a4e2\n0x98c23e9d8f34fefb1b7bd6a91b7ff122f4e16f5c <=> 0x98c2__6f5c\n0x9ec6f08190dea04a54f8afc53db96134e5e3fdfb <=> 0x9ec6__fdfb\n0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48 <=> 0xa0b8__eb48\n0xadc45df3cf1584624c97338bef33363bf5b97ada <=> 0xadc4__7ada\n0xb27c52c7f84819e3157993489741cb60786ae330 <=> 0xb27c__e330\n0xcc31418a98f7afc4a9e2f8ea8fa6cbd4dbb4c9f7 <=> 0xcc31__c9f7\n0xe7b67f44ea304dd7f6d215b13686637ff64cd2b2 <=> 0xe7b6__d2b2\n0xea674bbc33ae708bc9eb4ba348b04e4eb55b496b <=> 0xea67__496b"
    };
}
