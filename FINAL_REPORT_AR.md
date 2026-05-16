# Token Crowdsale (ICO) Platform

## 1. Project Overview

This project is an Initial Coin Offering (ICO) decentralized application. The idea is to sell a new ERC20 token to investors in exchange for ETH.

The investor connects a wallet using MetaMask, sends ETH to the crowdsale smart contract, and receives `MYT` tokens. The smart contract controls the sale rules automatically.

The project was implemented using:

- Solidity smart contracts.
- OpenZeppelin crowdsale and ERC20 contracts.
- Truffle for compilation, deployment, and testing.
- Ganache as a local Ethereum blockchain.
- MetaMask as the user wallet.
- ethers.js for the frontend connection.

## 2. Problem Understanding

The problem is: how can a blockchain project sell a new token in a controlled and transparent way?

The smart contract solves this because it:

- accepts ETH from investors,
- checks that the sale is currently open,
- rejects invalid purchases,
- calculates the token amount,
- mints tokens to the buyer,
- forwards ETH to the project wallet,
- stops minting after finalization,
- records transactions on the blockchain.

This removes the need for a trusted middleman. The rules are written in code and executed by the blockchain.

## 3. Important Definitions

### Smart Contract

A smart contract is a program deployed on the blockchain. Users interact with it through transactions.

### ERC20 Token

ERC20 is a standard for tokens on Ethereum. It defines common functions such as `balanceOf`, `transfer`, and `totalSupply`.

### ICO

ICO means Initial Coin Offering. It is a fundraising method where a project sells tokens to investors.

### Crowdsale

Crowdsale means token sale. In this project, the crowdsale contract sells `MYT` tokens for ETH.

### Ganache

Ganache is a local Ethereum blockchain used for development and testing. It gives test accounts with fake ETH.

### Truffle

Truffle is a framework used to compile, deploy, and test Solidity smart contracts.

### MetaMask

MetaMask is a crypto wallet used to sign transactions from the browser.

### ethers.js

ethers.js is a JavaScript library used by the UI to connect to MetaMask and interact with the smart contract.

## 4. Project Files

| File | Purpose |
|---|---|
| `contracts/MyToken.sol` | Defines the ERC20 token being sold. |
| `contracts/MyCrowdsale.sol` | Defines the ICO crowdsale contract. |
| `contracts/Migrations.sol` | Standard Truffle migration helper contract. |
| `migrations/1_initial_migration.js` | Deploys the Truffle migrations contract. |
| `migrations/2_deploy_contracts.js` | Deploys `MyCrowdsale` with start time, end time, rate, cap, and wallet. |
| `test/MyCrowdsale.test.js` | Contains the automated test cases. |
| `ui/index.html` | Bonus frontend UI using ethers.js and MetaMask. |
| `scripts/demo-transactions.js` | Generates transaction logs for the report. |
| `truffle-config.js` | Connects Truffle to Ganache at `127.0.0.1:8545`. |

## 5. Team Division

### Member 1: Project Idea and Environment

Responsibilities:

- Explain ICO, ERC20, smart contracts, Ganache, Truffle, MetaMask.
- Explain why the project is useful.
- Explain the user flow.

Relevant files:

- `truffle-config.js`
- `package.json`
- `README.md`

### Member 2: Smart Contracts

Responsibilities:

- Explain `MyToken.sol`.
- Explain `MyCrowdsale.sol`.
- Explain OpenZeppelin inheritance.
- Explain buy, mint, cap, finalize.

Relevant files:

- `contracts/MyToken.sol`
- `contracts/MyCrowdsale.sol`
- `node_modules/zeppelin-solidity/contracts/crowdsale/Crowdsale.sol`
- `node_modules/zeppelin-solidity/contracts/crowdsale/CappedCrowdsale.sol`
- `node_modules/zeppelin-solidity/contracts/crowdsale/FinalizableCrowdsale.sol`

### Member 3: Deployment and Testing

Responsibilities:

- Explain Truffle deployment.
- Explain Ganache local blockchain.
- Explain test cases and outputs.
- Explain transaction logs.

Relevant files:

- `migrations/2_deploy_contracts.js`
- `test/MyCrowdsale.test.js`
- `scripts/demo-transactions.js`

### Member 4: UI and Bonus

Responsibilities:

- Explain the frontend.
- Explain MetaMask connection.
- Explain ethers.js calls.
- Explain Slither/security bonus.
- Explain the finalization fix.

Relevant files:

- `ui/index.html`
- `contracts/MyCrowdsale.sol`
- `REPORT.md`

## 6. Smart Contract Code Explanation

### 6.1 `MyToken.sol`

```solidity
pragma solidity ^0.4.18;
```

This sets the Solidity compiler version. The project uses old OpenZeppelin contracts, so Solidity `0.4.18` is required.

```solidity
import "zeppelin-solidity/contracts/token/ERC20/MintableToken.sol";
```

This imports a mintable ERC20 token from OpenZeppelin.

```solidity
contract MyToken is MintableToken
```

This means `MyToken` inherits ERC20 behavior and minting functionality.

```solidity
string public constant name = "My Token";
string public constant symbol = "MYT";
uint8 public constant decimals = 18;
```

These are the token details:

- name: token full name,
- symbol: short token symbol,
- decimals: token precision, same style as ETH.

### 6.2 `MyCrowdsale.sol`

```solidity
contract MyCrowdsale is CappedCrowdsale, FinalizableCrowdsale
```

`MyCrowdsale` inherits from:

- `CappedCrowdsale`: adds a maximum ETH cap.
- `FinalizableCrowdsale`: allows owner finalization after sale ends.

#### Constructor

```solidity
function MyCrowdsale(uint256 _startTime, uint256 _endTime, uint256 _rate, uint256 _cap, address _wallet) public
  CappedCrowdsale(_cap)
  Crowdsale(_startTime, _endTime, _rate, _wallet)
{
}
```

This runs when the contract is deployed. It receives:

- `_startTime`: sale start timestamp,
- `_endTime`: sale end timestamp,
- `_rate`: token rate,
- `_cap`: maximum ETH accepted,
- `_wallet`: ETH receiver wallet.

#### `createTokenContract`

```solidity
function createTokenContract() internal returns (MintableToken) {
  return new MyToken();
}
```

This creates our custom `MyToken` instead of a generic token.

#### `hasEnded`

```solidity
function hasEnded() public view returns (bool) {
  return super.hasEnded();
}
```

Checks if the sale has ended. Because of inheritance, it considers both end time and cap.

#### `getTokenAmount`

```solidity
function getTokenAmount(uint256 weiAmount) internal view returns(uint256) {
  return super.getTokenAmount(weiAmount);
}
```

Calculates token amount:

```text
tokens = weiAmount * rate
```

In the UI test:

```text
0.1 ETH * rate 10 = 1.0 MYT
```

#### `forwardFunds`

```solidity
function forwardFunds() internal {
  return super.forwardFunds();
}
```

Forwards ETH to the project wallet.

#### `validPurchase`

```solidity
function validPurchase() internal view returns (bool) {
  return super.validPurchase();
}
```

Checks whether purchase is valid:

- sale is inside time window,
- ETH amount is not zero,
- cap is not exceeded.

#### `finalization`

```solidity
function finalization() internal {
  token.finishMinting();
  super.finalization();
}
```

This is the security fix. It stops token minting after the ICO is finalized.

## 7. Inherited OpenZeppelin Logic

### 7.1 `Crowdsale.sol`

Most buying logic is inherited from OpenZeppelin.

Important variables:

```solidity
MintableToken public token;
uint256 public startTime;
uint256 public endTime;
address public wallet;
uint256 public rate;
uint256 public weiRaised;
```

Important event:

```solidity
event TokenPurchase(address indexed purchaser, address indexed beneficiary, uint256 value, uint256 amount);
```

This logs each token purchase.

Important function:

```solidity
function buyTokens(address beneficiary) public payable
```

This is the main purchase function. It:

1. checks the beneficiary address,
2. checks `validPurchase`,
3. reads `msg.value`,
4. calculates tokens,
5. increases `weiRaised`,
6. mints tokens,
7. emits `TokenPurchase`,
8. forwards ETH.

### 7.2 `Ownable.sol`

The admin is the `owner`.

```solidity
address public owner;
```

The deployer becomes owner:

```solidity
owner = msg.sender;
```

Admin check:

```solidity
modifier onlyOwner() {
  require(msg.sender == owner);
  _;
}
```

### 7.3 `FinalizableCrowdsale.sol`

```solidity
function finalize() onlyOwner public
```

Only the owner can finalize the sale, and only after the sale has ended.

## 8. Required Questions for Discussion

### 8.1 Where is register in the code?

There is no explicit function named `register`. In this ICO, registration happens when the investor buys tokens.

The equivalent is:

```solidity
function buyTokens(address beneficiary) public payable
```

Location:

`node_modules/zeppelin-solidity/contracts/crowdsale/Crowdsale.sol`

The purchase is recorded using:

```solidity
TokenPurchase(msg.sender, beneficiary, weiAmount, tokens);
```

### 8.2 Where is the admin and admin check?

The admin is:

```solidity
address public owner;
```

Location:

`node_modules/zeppelin-solidity/contracts/ownership/Ownable.sol`

The check is:

```solidity
modifier onlyOwner() {
  require(msg.sender == owner);
  _;
}
```

Used in:

```solidity
function finalize() onlyOwner public
```

Location:

`node_modules/zeppelin-solidity/contracts/crowdsale/FinalizableCrowdsale.sol`

### 8.3 Where is deploy in the code?

Deployment is in:

`migrations/2_deploy_contracts.js`

```javascript
deployer.deploy(MyCrowdsale, startTime, endTime, rate, cap, wallet);
```

### 8.4 Where is the test deploy?

Test deployment is in:

`test/MyCrowdsale.test.js`

```javascript
this.crowdsale = await MyCrowdsale.new(this.startTime, this.endTime, RATE, CAP, wallet);
```

## 9. Deployment Code

`migrations/2_deploy_contracts.js`:

```javascript
const latestBlock = web3.eth.getBlock('latest');
const startTime = latestBlock.timestamp + 300;
const endTime = startTime + 7 * 24 * 60 * 60;
const rate = 10;
const cap = web3.toWei(20, 'ether');
const wallet = accounts[1];

deployer.deploy(MyCrowdsale, startTime, endTime, rate, cap, wallet);
```

Meaning:

- sale starts after 5 minutes,
- sale lasts 7 days,
- rate is 10,
- cap is 20 ETH,
- wallet is the second Ganache account.

## 10. Test Cases

The tests are in `test/MyCrowdsale.test.js`.

| Test | Purpose | Result |
|---|---|---|
| create crowdsale with correct parameters | Checks constructor values | Passed |
| not accept payments before start | Prevents early purchase | Passed |
| accept payments during sale | Allows valid purchase and mints tokens | Passed |
| reject payments after end | Prevents late purchase | Passed |
| finalize after end and stop minting | Checks finalization and minting lock | Passed |
| reject payments over cap | Prevents exceeding cap | Passed |

Final output:

```text
6 passing
4 pending
```

The 4 pending tests are starter bonus ideas that were not required for the core implementation.

## 11. System Flowchart

```mermaid
flowchart TD
    A["Start Ganache"] --> B["Deploy MyCrowdsale using Truffle migrate"]
    B --> C["Copy Crowdsale contract address"]
    C --> D["Open UI at http://127.0.0.1:8080"]
    D --> E["Connect MetaMask on Ganache Local"]
    E --> F["Load contract address"]
    F --> G["Read sale state: token, rate, cap, weiRaised"]
    G --> H["User enters ETH amount"]
    H --> I["Click Buy Tokens"]
    I --> J["MetaMask confirms transaction"]
    J --> K["Crowdsale.buyTokens executes"]
    K --> L["validPurchase checks time/value/cap"]
    L --> M["Mint MYT tokens"]
    M --> N["Forward ETH to wallet"]
    N --> O["Transaction hash and block appear in log"]
```

## 12. UI Bonus

The UI is located at:

`ui/index.html`

URL:

```text
http://127.0.0.1:8080
```

### Connect Function

```javascript
async function connect()
```

It:

- checks MetaMask,
- creates ethers provider,
- requests wallet accounts,
- gets signer,
- gets user address,
- gets network,
- writes the address and network to the page.

### Load Contract Function

```javascript
async function loadContract()
```

It:

- validates the crowdsale address,
- creates ethers contract object,
- reads token address,
- creates token contract object,
- refreshes sale state.

### Refresh Function

```javascript
async function refresh()
```

It reads:

- rate,
- cap,
- weiRaised,
- hasEnded,
- decimals,
- symbol,
- token balance.

### Buy Function

```javascript
async function buyTokens()
```

It:

- validates beneficiary address,
- reads ETH amount,
- calls smart contract `buyTokens`,
- waits for mining,
- shows hash and gas used,
- refreshes balance.

## 13. UI Execution Evidence

The system was tested through the UI.

Observed values:

| Item | Value |
|---|---|
| Network | Ganache Local / chain ID 1337 |
| Connected account | `0xEc78A519Da389f9DD8a18ffA50acA7E4C6fC4ec9` |
| Crowdsale address | `0x0e696947a06550def604e82c26fd9e493e576337` |
| Token balance after purchase | `1.0 MYT` |
| ETH amount sent | `0.1 ETH` |
| Mined block | `27` |
| Gas used | `107889` |
| Transaction hash | `0x636e492bc88cbb9a244ff18f728f0c6e4746adecfb53d167260be19248ca0691` |

Screenshots to include:

1. MetaMask showing `10 ETH` on Ganache Local.
2. UI after loading contract showing token address, rate, cap, and `Has ended: No`.
3. MetaMask transaction request showing `0.1 ETH`.
4. UI after buying showing `Token balance: 1.0 MYT`, hash, block 27, gas used.
5. MetaMask activity showing `Buy Tokens Confirmed`.

## 14. Transaction Logs

A demo transaction script was also created:

`scripts/demo-transactions.js`

It prints:

- deploy transaction,
- buy transaction,
- finalize transaction,
- block number,
- transaction hash,
- from/to,
- value,
- gas used,
- final state.

This simulates an Etherscan-like transaction log on Ganache.

## 15. Static Analysis Bonus: Slither

The bonus asked to use a static smart contract analyzer such as Slither.

Slither was installed and attempted, but the full scan could not complete on this Windows setup because the starter project is old:

- Solidity `0.4.18`
- Truffle 4
- old `zeppelin-solidity` package
- old Truffle artifact format

The compatibility error was documented in the report.

Manual security review found a real issue:

The starter comment suggested finalization should stop minting, but the inherited `FinalizableCrowdsale.finalization()` is empty in this OpenZeppelin version.

Fix applied:

`contracts/MyCrowdsale.sol`

```solidity
function finalization() internal {
  token.finishMinting();
  super.finalization();
}
```

Test added:

`test/MyCrowdsale.test.js`

```javascript
(await this.token.mintingFinished()).should.be.equal(true);
```

This proves minting is closed after finalization.

## 16. Sepolia Bonus

Sepolia deployment was not completed because it requires:

- Sepolia RPC endpoint,
- Sepolia ETH,
- private key configuration,
- secure secret handling.

The project was successfully deployed and tested on Ganache local blockchain.

## 17. How to Run

Open PowerShell in the project folder:

```powershell
cd "C:\Users\Yara\Documents\Codex\2026-05-15\files-mentioned-by-the-user-sample\sample-crowdsale-starter-master"
```

Start Ganache:

```powershell
.\node_modules\.bin\ganache-cli.cmd -p 8545 -d
```

Deploy:

```powershell
.\node_modules\.bin\truffle.cmd migrate --reset --network development
```

Run tests:

```powershell
npm test
```

Start UI:

```powershell
cd ui
python -m http.server 8080 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:8080
```

## 18. Conclusion

The project successfully implements an ICO crowdsale platform. It creates an ERC20 token, sells it for ETH, enforces sale rules, forwards ETH to a wallet, records transactions, and provides a working UI with MetaMask and ethers.js.

The core contract, tests, deployment, transaction logs, UI bonus, and security fix were all completed and verified locally.

