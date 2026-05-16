const MyCrowdsale = artifacts.require('MyCrowdsale');
const MyToken = artifacts.require('MyToken');

const RATE = 10;
const CAP_ETH = 20;

function sendRpc(method, params) {
  return new Promise((resolve, reject) => {
    web3.currentProvider.sendAsync(
      { jsonrpc: '2.0', method, params, id: Date.now() },
      (err, result) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(result.result);
      }
    );
  });
}

function getBlock(blockNumber) {
  return new Promise((resolve, reject) => {
    web3.eth.getBlock(blockNumber, (err, block) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(block);
    });
  });
}

function getTransaction(txHash) {
  return new Promise((resolve, reject) => {
    web3.eth.getTransaction(txHash, (err, tx) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(tx);
    });
  });
}

function receiptFor(txHash) {
  return new Promise((resolve, reject) => {
    web3.eth.getTransactionReceipt(txHash, (err, receipt) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(receipt);
    });
  });
}

function ether(value) {
  return web3.toWei(value, 'ether');
}

function fromWei(value) {
  return web3.fromWei(value, 'ether').toString();
}

async function printTx(label, txHash, note) {
  const tx = await getTransaction(txHash);
  const receipt = await receiptFor(txHash);
  const block = await getBlock(tx.blockNumber);

  console.log(`\n[${label}]`);
  console.log(`hash: ${txHash}`);
  console.log(`block: ${tx.blockNumber}`);
  console.log(`timestamp: ${new Date(block.timestamp * 1000).toISOString()}`);
  console.log(`from: ${tx.from}`);
  console.log(`to: ${tx.to || '(contract creation)'}`);
  console.log(`value: ${fromWei(tx.value)} ETH`);
  console.log(`gas used: ${receipt.gasUsed}`);
  console.log(`status: ${receipt.status || 'success (pre-Byzantium style receipt)'}`);
  console.log(`note: ${note}`);
}

module.exports = async function (callback) {
  try {
    const accounts = web3.eth.accounts;
    const owner = accounts[0];
    const wallet = accounts[1];
    const investor = accounts[2];
    const otherInvestor = accounts[3];

    const latestBlock = web3.eth.getBlock('latest');
    const startTime = latestBlock.timestamp + 300;
    const endTime = startTime + 3600;
    const cap = ether(CAP_ETH);

    console.log('ICO Crowdsale Demo Transaction Log');
    console.log(`owner: ${owner}`);
    console.log(`wallet: ${wallet}`);
    console.log(`investor: ${investor}`);
    console.log(`other investor: ${otherInvestor}`);
    console.log(`rate: ${RATE} token units per wei`);
    console.log(`cap: ${CAP_ETH} ETH`);

    const crowdsale = await MyCrowdsale.new(startTime, endTime, RATE, cap, wallet, {
      from: owner,
      gas: 6000000,
    });
    const tokenAddress = await crowdsale.token();
    const token = MyToken.at(tokenAddress);

    console.log(`crowdsale address: ${crowdsale.address}`);
    console.log(`token address: ${tokenAddress}`);

    await printTx(
      'Deploy Crowdsale',
      crowdsale.transactionHash,
      'The owner deployed MyCrowdsale. The constructor also created the ERC20 token contract.'
    );

    await sendRpc('evm_increaseTime', [320]);
    await sendRpc('evm_mine', []);

    const buyOne = await crowdsale.buyTokens(investor, {
      from: investor,
      value: ether(1),
    });
    await printTx(
      'Buy 1 ETH',
      buyOne.tx,
      'Investor sent 1 ETH. The crowdsale minted RATE * weiAmount token units and forwarded ETH to wallet.'
    );

    const buyFive = await crowdsale.buyTokens(otherInvestor, {
      from: otherInvestor,
      value: ether(5),
    });
    await printTx(
      'Buy 5 ETH',
      buyFive.tx,
      'Another investor bought tokens while the sale was open and below the cap.'
    );

    const investorBalance = await token.balanceOf(investor);
    const otherBalance = await token.balanceOf(otherInvestor);
    const totalSupply = await token.totalSupply();
    const weiRaised = await crowdsale.weiRaised();

    console.log('\n[State After Purchases]');
    console.log(`investor token balance: ${investorBalance.toString()}`);
    console.log(`other investor token balance: ${otherBalance.toString()}`);
    console.log(`total token supply: ${totalSupply.toString()}`);
    console.log(`wei raised: ${weiRaised.toString()} wei (${fromWei(weiRaised)} ETH)`);
    console.log(`has ended: ${await crowdsale.hasEnded()}`);

    await sendRpc('evm_increaseTime', [3700]);
    await sendRpc('evm_mine', []);

    const finalize = await crowdsale.finalize({ from: owner });
    await printTx(
      'Finalize',
      finalize.tx,
      'After the end time, the owner finalized the crowdsale and locked its final state.'
    );

    console.log('\n[Final State]');
    console.log(`is finalized: ${await crowdsale.isFinalized()}`);
    console.log(`has ended: ${await crowdsale.hasEnded()}`);

    callback();
  } catch (error) {
    callback(error);
  }
};
