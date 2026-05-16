# Token Crowdsale (ICO) Platform Report

## 1. Project Idea and Problem Understanding

The required problem is to build and run an Initial Coin Offering (ICO) smart contract. In an ICO, a project creates a new ERC20 token and sells it to investors in exchange for ETH. The smart contract must control who can buy, when buying is allowed, how many tokens are minted for each payment, where the collected ETH goes, and when the sale ends.

This project solves the problem using an OpenZeppelin-style crowdsale:

- `MyToken` defines the ERC20 token being sold.
- `MyCrowdsale` sells the token for ETH.
- The crowdsale has a start time and end time.
- It has a fixed conversion rate.
- It has a maximum cap, so the sale cannot collect unlimited ETH.
- It forwards received ETH to a wallet address.
- It mints tokens automatically for the buyer.
- It can be finalized after the sale ends.

The implementation is based on `zeppelin-solidity` version `1.6.0` and Solidity `0.4.18`, matching the provided starter project.

## 2. Tools and Setup

The project uses:

- Solidity `^0.4.18`
- Truffle `^4.0.5`
- Ganache CLI `6.12.2` for a local blockchain
- OpenZeppelin old package name: `zeppelin-solidity`
- JavaScript tests using Mocha/Chai
- ethers.js in a simple UI

Commands used:

```bash
npm install --no-audit --no-fund --strict-ssl=false
npm install --save-dev ganache-cli@6.12.2 --no-audit --no-fund --strict-ssl=false
npm test
truffle migrate --reset --network development
truffle exec ./scripts/demo-transactions.js --network development
```

The original `package.json` scripts used Unix-style paths. They were changed to:

```json
"console": "truffle develop",
"test": "truffle test"
```

The original `truffle-config.js` was empty. A development network was added:

```javascript
networks: {
  development: {
    host: '127.0.0.1',
    port: 8545,
    network_id: '*',
  },
}
```

This lets Truffle connect to Ganache on the local machine.

## 3. Code Explanation

### 3.1 MyToken.sol

```solidity
pragma solidity ^0.4.18;
```

This tells the compiler that the contract must be compiled using Solidity version `0.4.18` or another compatible `0.4.x` version. This is required because the imported OpenZeppelin contracts in this starter project are old and written for Solidity 0.4.

```solidity
import "zeppelin-solidity/contracts/token/ERC20/MintableToken.sol";
```

This imports OpenZeppelin's `MintableToken`. A mintable token is an ERC20 token where new tokens can be created by the owner while minting is still open.

```solidity
contract MyToken is MintableToken {
```

`MyToken` inherits from `MintableToken`. This means it receives ERC20 behavior such as balances, transfers, allowances, and minting.

```solidity
string public constant name = "My Token";
string public constant symbol = "MYT";
uint8 public constant decimals = 18;
```

These define the token metadata:

- `name`: full token name shown in wallets.
- `symbol`: short ticker symbol.
- `decimals`: number of decimal places. `18` is the common Ethereum standard, like ETH.

### 3.2 MyCrowdsale.sol

```solidity
pragma solidity ^0.4.18;
```

The crowdsale contract uses the same Solidity version as the token and OpenZeppelin dependencies.

```solidity
import "zeppelin-solidity/contracts/crowdsale/CappedCrowdsale.sol";
import "zeppelin-solidity/contracts/crowdsale/FinalizableCrowdsale.sol";
import "./MyToken.sol";
```

These imports bring in the required building blocks:

- `CappedCrowdsale`: adds a maximum ETH cap.
- `FinalizableCrowdsale`: adds a `finalize()` function after the sale ends.
- `MyToken`: the custom token sold by this crowdsale.

```solidity
contract MyCrowdsale is CappedCrowdsale, FinalizableCrowdsale {
```

The contract inherits from both `CappedCrowdsale` and `FinalizableCrowdsale`. This combines both features into one ICO contract.

```solidity
function MyCrowdsale(
  uint256 _startTime,
  uint256 _endTime,
  uint256 _rate,
  uint256 _cap,
  address _wallet
) public
  CappedCrowdsale(_cap)
  Crowdsale(_startTime, _endTime, _rate, _wallet)
{
}
```

This is the constructor. It runs only once when the contract is deployed.

Parameters:

- `_startTime`: timestamp when investors can start buying.
- `_endTime`: timestamp when the sale ends.
- `_rate`: how many token units are created per wei.
- `_cap`: maximum ETH amount accepted by the sale.
- `_wallet`: wallet that receives collected ETH.

The constructor also calls parent constructors:

- `CappedCrowdsale(_cap)` stores the maximum cap.
- `Crowdsale(_startTime, _endTime, _rate, _wallet)` stores the sale timing, rate, wallet, and creates the token.

```solidity
function createTokenContract() internal returns (MintableToken) {
  return new MyToken();
}
```

This overrides the default OpenZeppelin token creation. Instead of selling a generic `MintableToken`, the crowdsale creates and sells `MyToken`.

```solidity
function hasEnded() public view returns (bool) {
  return super.hasEnded();
}
```

This checks if the sale has ended. Because the contract inherits from `CappedCrowdsale`, the sale ends if:

- current time is after `endTime`, or
- the cap has been reached.

`super.hasEnded()` means "call the parent implementation."

```solidity
function getTokenAmount(uint256 weiAmount) internal view returns(uint256) {
  return super.getTokenAmount(weiAmount);
}
```

This calculates how many tokens the buyer receives. The default formula is:

```text
token amount = wei amount * rate
```

For example, with `rate = 10`, sending `1 ETH` equals `10^18 wei`, so the buyer receives:

```text
10 * 10^18 token units = 10 MYT
```

because the token has `18` decimals.

```solidity
function forwardFunds() internal {
  return super.forwardFunds();
}
```

This forwards the ETH received by the crowdsale to the wallet address. This means the crowdsale contract does not keep the ETH balance; it immediately transfers funds to the project wallet.

```solidity
function validPurchase() internal view returns (bool) {
  return super.validPurchase();
}
```

This checks if a purchase is allowed. The inherited logic requires:

- the current time is inside the sale period,
- the payment value is not zero,
- the purchase does not exceed the cap.

```solidity
function finalization() internal {
  token.finishMinting();
  super.finalization();
}
```

This runs when the owner calls `finalize()` after the sale ends. The project was updated so finalization explicitly calls `token.finishMinting()`. This closes token minting after the ICO finishes.

This fix matters because the comment in the starter contract said finalization should stop minting, but the imported `FinalizableCrowdsale` implementation has an empty `finalization()` function.

### 3.3 Important Inherited Contracts

`Crowdsale` is the base contract. It stores:

- `token`: token being sold.
- `startTime` and `endTime`: sale period.
- `wallet`: ETH receiver.
- `rate`: token conversion rate.
- `weiRaised`: total ETH raised.

It also has `buyTokens(address beneficiary)`, which:

1. validates the purchase,
2. calculates token amount,
3. updates `weiRaised`,
4. mints tokens to the beneficiary,
5. emits `TokenPurchase`,
6. forwards ETH to the wallet.

`CappedCrowdsale` adds:

- `cap`: maximum ETH accepted.
- a cap check in `validPurchase()`.
- cap-based ending in `hasEnded()`.

`FinalizableCrowdsale` adds:

- `isFinalized`: final state flag.
- `finalize()`: can be called only by the owner after the sale ends.
- `Finalized` event.

`MintableToken` adds:

- `mint()`: create new tokens.
- `finishMinting()`: permanently stop minting.
- `mintingFinished`: boolean flag.

`SafeMath` is used by OpenZeppelin to prevent integer overflow and underflow when adding or multiplying unsigned integers.

## 4. Smart Contract Flow Chart

```mermaid
flowchart TD
    A["Deploy MyCrowdsale"] --> B["Constructor receives startTime, endTime, rate, cap, wallet"]
    B --> C["CappedCrowdsale stores cap"]
    B --> D["Crowdsale creates MyToken"]
    D --> E["ICO is waiting for start time"]
    E --> F{"Investor sends ETH or calls buyTokens"}
    F --> G{"Is sale active?"}
    G -- "No" --> H["Transaction reverts"]
    G -- "Yes" --> I{"Is value > 0 and within cap?"}
    I -- "No" --> H
    I -- "Yes" --> J["Calculate tokens = weiAmount * rate"]
    J --> K["Increase weiRaised"]
    K --> L["Mint MYT tokens to beneficiary"]
    L --> M["Emit TokenPurchase event"]
    M --> N["Forward ETH to wallet"]
    N --> O{"End time passed or cap reached?"}
    O -- "No" --> F
    O -- "Yes" --> P["Owner calls finalize"]
    P --> Q["finishMinting closes token creation"]
    Q --> R["isFinalized = true"]
```

## 5. Test Cases

The test file is `test/MyCrowdsale.test.js`.

| Test case | Purpose | Expected result | Actual result |
|---|---|---|---|
| Create crowdsale with correct parameters | Checks start time, end time, rate, wallet, cap, token address | All stored values match constructor inputs | Passed |
| Reject payments before start | Sends ETH before sale starts | Transaction reverts | Passed |
| Accept payments during sale | Moves time to sale period and buys tokens | Buyer receives correct MYT amount and total supply increases | Passed |
| Reject payments after end | Moves time after end and tries buying | Transaction reverts | Passed |
| Finalize after end and stop minting | Calls `finalize()` after sale end | `isFinalized = true` and `mintingFinished = true` | Passed |
| Reject payments over cap | Buys up to cap, then sends extra wei | Extra purchase reverts | Passed |

Final test output:

```text
6 passing
4 pending
```

The pending tests are optional starter ideas:

- 10% bonus for large investors.
- minting 20% to owner on finish.
- whitelist-only participation.
- only owner can whitelist.

They are intentionally still marked with `it.skip`.

## 6. Transaction Logs

The transaction log was generated using:

```bash
truffle exec ./scripts/demo-transactions.js --network development
```

Local Ganache accounts:

| Role | Address |
|---|---|
| Owner | `0x90f8bf6a479f320ead074411a4b0e7944ea8c9c1` |
| Wallet | `0xffcf8fdee72ac11b5c542428b35eef5769c409f0` |
| Investor | `0x22d491bde2303f2f43325b2108d26f1eaba1e32b` |
| Other investor | `0xe11ba2b4d45eaed5996cd0823791e0c93114882d` |

Demo deployment:

| Item | Value |
|---|---|
| Crowdsale address | `0x21a59654176f2689d12e828b77a783072cd26680` |
| Token address | `0x753e245b31fd9e0694c78e0439578775eb0f1ca7` |
| Rate | `10` token units per wei |
| Cap | `20 ETH` |

Transaction list:

| Action | Hash | Block | From | To | Value | Gas used | What happened |
|---|---|---:|---|---|---:|---:|---|
| Deploy Crowdsale | `0x7ff9fa01b5c98c6b094433fcca57d61e6ca60515041be4df3536ad7a8dd81fa1` | 43 | Owner | Contract creation | 0 ETH | 3,488,009 | Deployed `MyCrowdsale`; constructor also created `MyToken`. |
| Buy 1 ETH | `0x9d95fd4ad4a65f4066fee6881487d541ec715606fd551affac49455e27c6342a` | 45 | Investor | Crowdsale | 1 ETH | 107,889 | Investor received `10 MYT`; ETH was forwarded to wallet. |
| Buy 5 ETH | `0xa3fe1a58366f101fb00375c28ce115d4df4feb7d60f95430a5a610fbee12c934` | 46 | Other investor | Crowdsale | 5 ETH | 77,889 | Other investor received `50 MYT`; ETH was forwarded to wallet. |
| Finalize | `0x19960e3d5e1fed0615a8398c693a8f4ae9cca4689544c4111030117cce6a4c2b` | 48 | Owner | Crowdsale | 0 ETH | 43,683 | Owner finalized the sale and token minting was stopped. |

State after purchases:

```text
investor token balance: 10000000000000000000
other investor token balance: 50000000000000000000
total token supply: 60000000000000000000
wei raised: 6000000000000000000 wei (6 ETH)
has ended: false
```

Final state:

```text
is finalized: true
has ended: true
```

This is similar to what Etherscan shows on a public blockchain: transaction hash, block number, sender, receiver, value, gas, and status.

## 7. UI Bonus

A simple dApp UI was created at:

```text
ui/index.html
```

The UI uses ethers.js and MetaMask. It can:

- connect to a wallet,
- load a deployed `MyCrowdsale` address,
- read token address,
- read rate, cap, `weiRaised`, and `hasEnded`,
- read the connected account's token balance,
- call `buyTokens(address)` with an ETH amount,
- show transaction hash and mined block.

To use it locally:

1. Run Ganache on `127.0.0.1:8545`.
2. Run:

```bash
truffle migrate --reset --network development
```

3. Copy the deployed `MyCrowdsale` address.
4. Open `ui/index.html` in the browser.
5. Connect MetaMask to the local Ganache network.
6. Paste the crowdsale address and buy tokens.

Last migration output:

```text
MyCrowdsale: 0xad888d0ade988ebee74b8d4f39bf29a8d0fe8a8d
```

## 8. Static Analysis Bonus: Slither

Slither was installed:

```bash
python -m pip install --user slither-analyzer
```

However, the full Slither scan could not complete because the starter project is very old:

1. Slither first used global Truffle 5, which used Solidity `0.5.16`.
2. The contracts require Solidity `^0.4.18`, so compilation failed.
3. After forcing the local Truffle 4 path, compilation succeeded, but Slither/Crytic failed on old Truffle artifact format with:

```text
KeyError: 'absolutePath'
```

4. Direct `solc-select install 0.4.18` failed on this Windows environment with:

```text
OPENSSL_Uplink ... no OPENSSL_Applink
```

5. Direct `solcjs` was also not accepted by Slither because Slither expects native `solc --combined-json` behavior.

Even though Slither could not finish in this legacy Windows setup, manual review identified and fixed one real issue:

| Finding | Risk | Fix |
|---|---|---|
| Starter comment said finalization stops minting, but the imported `FinalizableCrowdsale.finalization()` is empty | Token minting state would not be explicitly closed after sale finalization | Added `token.finishMinting()` inside `MyCrowdsale.finalization()` and added a test for `mintingFinished = true` |

Recommended security improvements for a production version:

- Upgrade to Solidity `0.8.x`.
- Use the modern `@openzeppelin/contracts` package.
- Add explicit minimum and maximum contribution rules.
- Add a whitelist/KYC mechanism if required.
- Add clear refund logic if the ICO has a funding goal.
- Run Slither on a Linux environment or WSL with native `solc 0.4.18`.
- Never use this old starter code for production without an audit.

## 9. Sepolia Bonus Note

The project was run on a local Ganache blockchain. Deployment to Sepolia was not completed because it requires:

- a Sepolia RPC endpoint,
- a funded Sepolia test account,
- a private key or wallet configuration,
- careful handling of secrets outside the report.

The UI is ready to work with Sepolia if the contract is deployed there and MetaMask is switched to Sepolia.

## 10. Conclusion

The ICO platform successfully sells a custom ERC20 token for ETH. The smart contract enforces the sale time window, rejects invalid purchases, respects the hard cap, forwards ETH to the wallet, mints tokens to buyers, and finalizes the sale by stopping token minting.

The project was compiled, deployed locally, tested with Ganache and Truffle, and supported by a simple ethers.js UI. The transaction log proves that contract deployment, token purchase, ETH forwarding, and finalization all worked correctly.
