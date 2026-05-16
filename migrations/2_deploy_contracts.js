const MyCrowdsale = artifacts.require('MyCrowdsale');

module.exports = function (deployer, network, accounts) {
  const latestBlock = web3.eth.getBlock('latest');
  const startTime = latestBlock.timestamp + 300;
  const endTime = startTime + 7 * 24 * 60 * 60;
  const rate = 10;
  const cap = web3.toWei(20, 'ether');
  const wallet = accounts[1];

  deployer.deploy(MyCrowdsale, startTime, endTime, rate, cap, wallet);
};
