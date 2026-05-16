# دليل المناقشة بالعامية - Token Crowdsale ICO Platform

## 0. احفظي أول دقيقة: المشروع ده فكرته إيه؟

المشروع بتاعنا عبارة عن dApp لبيع توكن جديد مقابل ETH. اسمه Token Crowdsale أو ICO.

يعني بدل ما الشركة أو المشروع يبيع التوكنات يدوي، عملنا smart contract هو اللي يستقبل ETH من المستثمر، يحسب المستثمر يستحق كام توكن، يطبعله التوكنات، ويبعت ETH لمحفظة المشروع.

الجملة المختصرة:

> احنا عاملين ICO platform: المستخدم بيوصل MetaMask، يحط عنوان عقد البيع، يدفع ETH، والعقد يطلعله ERC20 token اسمه MYT. كل ده بيحصل على blockchain محلي باستخدام Ganache.

## 1. يعني إيه الحاجات الأساسية؟

### يعني إيه Blockchain؟

Blockchain هي شبكة بتسجل transactions. بدل ما البيانات تكون عند سيرفر واحد، بتتسجل في blocks وكل transaction يبقى ليها hash. في مشروعنا استخدمنا blockchain محلي مش حقيقي على الإنترنت.

### يعني إيه Ethereum؟

Ethereum شبكة blockchain بتسمح نشغل smart contracts. العقد الذكي كود بيتنشر على الشبكة والناس تتعامل معاه بtransactions.

### يعني إيه Smart Contract؟

Smart contract هو كود بيتنفذ على blockchain. في مشروعنا العقد هو اللي بيبيع التوكنات. يعني بدل admin يدوي يقول "فلان دفع وندي له توكن"، العقد بيعملها أوتوماتيك.

### يعني إيه ERC20 Token؟

ERC20 هو standard للتوكنات على Ethereum. معناه إن التوكن لازم يبقى عنده functions معروفة زي balanceOf وtransfer وtotalSupply. التوكن بتاعنا اسمه My Token ورمزه MYT.

مكانه في الكود:

`contracts/MyToken.sol`

```solidity
contract MyToken is MintableToken {
  string public constant name = "My Token";
  string public constant symbol = "MYT";
  uint8 public constant decimals = 18;
}
```

### يعني إيه ICO؟

ICO اختصار Initial Coin Offering. دي طريقة مشروع يبيع بيها توكن جديد للناس مقابل ETH. المستثمر يدفع ETH وياخد توكن.

### يعني إيه Crowdsale؟

Crowdsale يعني بيع جماعي. العقد هنا مسؤول عن البيع: يبدأ إمتى، ينتهي إمتى، سعر التوكن كام، أقصى مبلغ كام، والفلوس تروح لمين.

### يعني إيه Ganache؟

Ganache برنامج بيعمل Ethereum blockchain وهمية على الجهاز. بدل ما نجرب على شبكة حقيقية ونحتاج فلوس حقيقية، بنجرب محلياً. لما شفتي الشاشة السودا وفيها `Listening on 127.0.0.1:8545`، ده معناه Ganache شغال.

### يعني إيه Truffle؟

Truffle framework بيساعدنا نعمل compile وdeploy وtest للsmart contracts. يعني بدل ما نعمل كل حاجة يدوي، Truffle عنده commands:

```powershell
npm test
truffle migrate --reset --network development
```

### يعني إيه Deploy؟

Deploy يعني ننشر العقد على blockchain. لما بنعمل deploy، بيطلع contract address. العنوان ده هو اللي حطيناه في الUI:

```text
0x0e696947a06550def604e82c26fd9e493e576337
```

### يعني إيه MetaMask؟

MetaMask محفظة. هي اللي بتمضي transactions. لما ضغطتي Buy Tokens، MetaMask فتح confirmation، ولما وافقتي transaction اتبعتت للعقد.

### يعني إيه ethers.js؟

ethers.js مكتبة JavaScript بتخلي صفحة HTML تكلم smart contract من المتصفح. هي اللي استخدمناها في الUI عشان connect wallet وload contract وbuy tokens.

## 2. المشروع معمول ليه؟ وفايدته إيه؟

المشكلة: لو مشروع عايز يبيع توكن جديد، مين يضمن إن البيع منظم؟ مين يحسب التوكنات؟ مين يمنع البيع قبل البداية أو بعد النهاية؟ مين يمنع إن المشروع يجمع فوق الcap؟

الحل: smart contract.

فايدة العقد:

- بيمنع الشراء قبل startTime.
- بيمنع الشراء بعد endTime.
- بيمنع تخطي cap.
- بيحسب التوكنات تلقائي.
- بيحول ETH لمحفظة المشروع.
- بيسجل transaction على blockchain.
- بيقفل minting بعد finalization.

## 3. نقسم الشرح على 4 أشخاص

### الشخص الأول: فكرة المشروع والبيئة

ياخد:

- تعريف ICO.
- تعريف ERC20.
- تعريف Ganache وMetaMask وTruffle.
- تشغيل المشروع.
- الflow العام.

يقول:

> المشروع ICO dApp. استخدمنا Ganache كشبكة محلية، Truffle للcompile/deploy/test، MetaMask للمحفظة، وethers.js للواجهة. المستخدم يدفع ETH وياخد MYT token.

أماكن مهمة:

- `truffle-config.js`: إعداد اتصال Truffle بGanache.
- `package.json`: أوامر npm وdependencies.
- `ui/index.html`: الواجهة.

### الشخص الثاني: Smart Contracts

ياخد:

- `MyToken.sol`.
- `MyCrowdsale.sol`.
- OpenZeppelin inheritance.
- أهم functions.

يقول:

> MyToken هو ERC20 mintable token. MyCrowdsale هو عقد البيع، وارث من CappedCrowdsale عشان cap، ومن FinalizableCrowdsale عشان finalize.

أماكن مهمة:

- `contracts/MyToken.sol`
- `contracts/MyCrowdsale.sol`
- `node_modules/zeppelin-solidity/contracts/crowdsale/Crowdsale.sol`
- `node_modules/zeppelin-solidity/contracts/crowdsale/CappedCrowdsale.sol`
- `node_modules/zeppelin-solidity/contracts/crowdsale/FinalizableCrowdsale.sol`

### الشخص الثالث: Deploy و Tests

ياخد:

- Migration/deploy.
- tests.
- transaction logs.

يقول:

> الdeploy في migrations/2_deploy_contracts.js. بنحدد startTime/endTime/rate/cap/wallet وبعدين deployer.deploy. والtests في test/MyCrowdsale.test.js بتتأكد إن الشراء قبل البداية مرفوض، أثناء البيع شغال، بعد النهاية مرفوض، cap شغال، وfinalize بيقفل minting.

أماكن مهمة:

- `migrations/2_deploy_contracts.js`
- `test/MyCrowdsale.test.js`
- `scripts/demo-transactions.js`

### الشخص الرابع: UI والبونص والأمان

ياخد:

- واجهة HTML/CSS/JS.
- connect MetaMask.
- load contract.
- buy tokens.
- Slither/security bonus.
- fix بتاع finishMinting.

يقول:

> عملنا UI بسيطة بethers.js. المستخدم بيوصل MetaMask، يحط contract address، يضغط Load Contract، وبعدها يشتري tokens. كمان حاولنا Slither كstatic analyzer، وبسبب قدم المشروع حصل compatibility issue، لكن عملنا manual security fix: قفل minting في finalization.

أماكن مهمة:

- `ui/index.html`
- `contracts/MyCrowdsale.sol` عند `finalization()`
- `REPORT.md` سكشن Slither.

## 4. Flow بتاع السيستم: بضغط فين وبيحصل إيه؟

### عملياً على الشاشة

1. نشغل Ganache:

```powershell
.\node_modules\.bin\ganache-cli.cmd -p 8545 -d
```

ده بيشغل blockchain محلي على:

```text
127.0.0.1:8545
```

2. نعمل deploy:

```powershell
.\node_modules\.bin\truffle.cmd migrate --reset --network development
```

ده بيطلع contract address:

```text
MyCrowdsale: 0x0e696947a06550def604e82c26fd9e493e576337
```

3. نشغل الUI:

```powershell
cd ui
python -m http.server 8080 --bind 127.0.0.1
```

ونفتح:

```text
http://127.0.0.1:8080
```

4. من MetaMask نختار Ganache Local.

5. ندوس Connect MetaMask.

6. نحط Crowdsale address.

7. ندوس Load Contract.

8. نكتب ETH amount مثلاً `0.1`.

9. ندوس Buy Tokens.

10. MetaMask يفتح confirmation، نضغط Confirm.

11. بعد ما transaction تتعمل:

- Token balance بقى `1.0 MYT`.
- ETH قل من `10 ETH` إلى حوالي `9.898 ETH` بسبب 0.1 ETH + gas.
- Transaction Log ظهر فيه hash وblock.

### جوه الكود بيحصل إيه؟

1. زر Connect MetaMask بينادي function `connect()` في `ui/index.html`.
2. `connect()` بيطلب الحساب من MetaMask باستخدام:

```javascript
provider.send('eth_requestAccounts', [])
```

3. زر Load Contract بينادي `loadContract()`.
4. `loadContract()` يعمل object للعقد:

```javascript
crowdsale = new ethers.Contract(address, crowdsaleAbi, signer);
```

5. زر Buy Tokens بينادي `buyTokens()` في الUI.
6. الUI بينادي smart contract:

```javascript
crowdsale.buyTokens(beneficiary, { value: ethers.utils.parseEther(amount) })
```

7. جوه العقد الأساسي OpenZeppelin `Crowdsale.sol` function `buyTokens()` بتشتغل.
8. العقد يتأكد من `validPurchase()`.
9. يحسب التوكنات `weiAmount * rate`.
10. يعمل mint للتوكنات.
11. يطلع event اسمه `TokenPurchase`.
12. يحول ETH للwallet.

## 5. أهم 3 أسئلة انتي قلتي عليهم

### السؤال 1: الريجيستير فين في الكود؟

الإجابة:

> مفيش function اسمها register صريحة، لأن ده ICO. التسجيل هنا معناه إن المستثمر يشارك في البيع، وده بيحصل لما ينادي buyTokens ويدفع ETH. العملية بتتسجل في TokenPurchase event.

المكان:

`node_modules/zeppelin-solidity/contracts/crowdsale/Crowdsale.sol`

```solidity
function buyTokens(address beneficiary) public payable
```

وداخلها:

```solidity
require(validPurchase());
token.mint(beneficiary, tokens);
TokenPurchase(msg.sender, beneficiary, weiAmount, tokens);
```

قولي:

> الregister عندنا مش user registration، هو purchase registration. بيتسجل لما TokenPurchase event يطلع.

### السؤال 2: الأدمن فين؟ والكود اللي بيشيك عليه فين؟

الإجابة:

> الأدمن اسمه owner، جاي من Ownable.sol. اللي بينشر العقد بيبقى owner. والcheck بيتم بالmodifier onlyOwner.

المكان:

`node_modules/zeppelin-solidity/contracts/ownership/Ownable.sol`

```solidity
address public owner;
```

```solidity
function Ownable() public {
  owner = msg.sender;
}
```

```solidity
modifier onlyOwner() {
  require(msg.sender == owner);
  _;
}
```

وبيستخدم في:

`node_modules/zeppelin-solidity/contracts/crowdsale/FinalizableCrowdsale.sol`

```solidity
function finalize() onlyOwner public
```

يعني:

> أي حد غير owner لو حاول finalize العقد هيتعمله revert.

### السؤال 3: الديبلوي فين؟ وكود التيست فين؟

الديبلوي الحقيقي:

`migrations/2_deploy_contracts.js`

```javascript
deployer.deploy(MyCrowdsale, startTime, endTime, rate, cap, wallet);
```

هنا بنجهز:

```javascript
startTime
endTime
rate = 10
cap = 20 ETH
wallet = accounts[1]
```

كود التيست:

`test/MyCrowdsale.test.js`

الdeploy داخل التيست:

```javascript
this.crowdsale = await MyCrowdsale.new(this.startTime, this.endTime, RATE, CAP, wallet);
```

قولي:

> عندنا deploy للتشغيل في migrations، وdeploy منفصل داخل tests عشان كل test يبدأ بعقد جديد ونظيف.

## 6. سؤال fix: اللي عمل الفيكس فين؟

الfix في:

`contracts/MyCrowdsale.sol`

```solidity
function finalization() internal {
  token.finishMinting();
  super.finalization();
}
```

ليه عملناه؟

> عشان بعد انتهاء الICO، المفروض مينفعش يتطبع توكنات جديدة. OpenZeppelin القديمة عندنا finalization بتاعتها فاضية، فإحنا أضفنا finishMinting عشان نقفل minting.

وإثبتناه في test:

`test/MyCrowdsale.test.js`

```javascript
it('should finalize after end and stop token minting', async function () {
  await increaseTimeTo(this.afterEndTime);
  await this.crowdsale.finalize({ from: owner }).should.be.fulfilled;

  (await this.crowdsale.isFinalized()).should.be.equal(true);
  (await this.token.mintingFinished()).should.be.equal(true);
});
```

يعني ده مش test بس، ده fix في contract ومعاه test يثبت إنه شغال.

## 7. كود connect مهم وفين الURL؟

الURL بتاع الواجهة:

```text
http://127.0.0.1:8080
```

الURL ده جاي من إننا شغلنا static server:

```powershell
python -m http.server 8080 --bind 127.0.0.1
```

كود connect في:

`ui/index.html`

```javascript
async function connect() {
  if (!window.ethereum) {
    $('log').textContent = 'MetaMask is not installed.';
    return;
  }

  provider = new ethers.providers.Web3Provider(window.ethereum);
  await provider.send('eth_requestAccounts', []);
  signer = provider.getSigner();
  account = await signer.getAddress();
  const network = await provider.getNetwork();

  $('account').value = account;
  $('beneficiary').value = account;
  $('network').value = `${network.name} (${network.chainId})`;
  $('log').textContent = `Connected: ${account}`;
}
```

شرحها:

- `window.ethereum`: دي MetaMask injected object في المتصفح.
- `Web3Provider`: بيوصل ethers.js بMetaMask.
- `eth_requestAccounts`: يطلب من المستخدم يسمح للموقع يشوف الحساب.
- `getSigner`: يجيب الحساب اللي هيوقع transactions.
- `getAddress`: يجيب address بتاع المستخدم.
- `getNetwork`: يعرف احنا على Ganache ولا Mainnet.

## 8. أهم functions بتأثر على المشروع كله

### في `contracts/MyToken.sol`

`MyToken`:

> ده التوكن اللي بيتباع. وارث من MintableToken، فالعقد يقدر يعمل mint للمستثمرين.

`name`, `symbol`, `decimals`:

> بيانات التوكن اللي بتظهر للمحفظة والUI.

### في `contracts/MyCrowdsale.sol`

`MyCrowdsale(...) constructor`:

> بياخد إعدادات البيع: البداية، النهاية، السعر، cap، wallet.

`createTokenContract()`:

> بتخلي crowdsale يبيع MyToken بتاعنا بدل token عام.

`hasEnded()`:

> بتقول البيع خلص ولا لسه. بتعتمد على الوقت والcap.

`getTokenAmount()`:

> بتحسب المستثمر هياخد كام توكن.

`forwardFunds()`:

> بتحول ETH لمحفظة المشروع.

`validPurchase()`:

> بتراجع هل الشراء مسموح: جوه الوقت، المبلغ مش صفر، وتحت cap.

`finalization()`:

> بتقفل minting بعد نهاية البيع.

### في OpenZeppelin `Crowdsale.sol`

`buyTokens()`:

> دي أهم function في المشروع. المستثمر بيدفع ETH، وهي بتحسب وتعمل mint وتبعت ETH للwallet.

`TokenPurchase event`:

> ده log للشراء. شبه اللي بنشوفه في Etherscan.

### في `FinalizableCrowdsale.sol`

`finalize()`:

> owner بس يقدر يناديها بعد نهاية البيع.

### في `Ownable.sol`

`onlyOwner()`:

> check إن اللي بينادي function هو الأدمن.

## 9. أدوات البونص

### UI Bonus

اتعمل ب:

- HTML
- CSS
- JavaScript
- ethers.js
- MetaMask

المكان:

`ui/index.html`

استخدمناه إزاي؟

- Connect wallet.
- Load contract.
- Read sale state.
- Buy tokens.
- Show transaction hash.

إثباته:

- اشتريتي `0.1 ETH`.
- ظهر `Token balance: 1.0 MYT`.
- ظهر `Mined in block 27`.
- MetaMask قال `Buy Tokens Confirmed`.

### Slither Bonus

Slither static analyzer يعني أداة بتقرأ Solidity وتدور على vulnerabilities. المطلوب في البونص كان استخدام static analyzer زي Slither.

إحنا ثبتناه وحاولنا نشغله، بس المشروع قديم جداً:

- Solidity `0.4.18`
- Truffle 4
- zeppelin-solidity old package

فحصل compatibility issue على Windows. كتبنا ده بصراحة في التقرير.

لكن عملنا manual security fix:

`contracts/MyCrowdsale.sol`

```solidity
token.finishMinting();
```

والtest بتاعه موجود.

## 10. أسئلة متوقعة بنفس النهج

### لو سألت: ليه استخدمنا OpenZeppelin؟

قولي:

> عشان OpenZeppelin مكتبة عقود جاهزة ومجربة، بتوفر ERC20 وCrowdsale وOwnable وSafeMath بدل ما نكتبهم من الصفر ونغلط.

### لو سألت: ليه استخدمنا SafeMath؟

قولي:

> في Solidity القديمة 0.4 مفيش overflow protection تلقائي، فSafeMath بتحمي عمليات الجمع والضرب من overflow.

### لو سألت: مين بياخد الفلوس؟

قولي:

> wallet address اللي متحدد في constructor. في deploy خليته accounts[1] في migrations/2_deploy_contracts.js.

### لو سألت: إزاي السعر بيتحسب؟

قولي:

> السعر اسمه rate. عندنا rate = 10. يعني 1 ETH يدي 10 MYT، و0.1 ETH يدي 1 MYT.

### لو سألت: إزاي عرفت إن الشراء اشتغل؟

قولي:

> من الUI ظهر Token balance = 1.0 MYT، ومن MetaMask ظهر Buy Tokens Confirmed، ومن transaction log ظهر hash وblock 27.

### لو سألت: إزاي تمنع الشراء بعد نهاية البيع؟

قولي:

> validPurchase بتراجع الوقت، وhasEnded بتحدد النهاية. والtest should reject payments after end بيتأكد من ده.

### لو سألت: إزاي تمنع جمع أكتر من cap؟

قولي:

> CappedCrowdsale بيضيف cap وبيعمل check إن weiRaised + msg.value <= cap.

### لو سألت: إيه الفرق بين compile وdeploy؟

قولي:

> compile يحول Solidity bytecode وABI. deploy ينشر الbytecode على blockchain ويطلع contract address.

### لو سألت: إيه ABI؟

قولي:

> ABI زي menu للcontract، بيقول للfrontend أسماء functions وparameters عشان ethers.js يعرف يكلم العقد.

### لو سألت: ليه استخدمنا Ganache مش Sepolia؟

قولي:

> Ganache أسرع وأسهل للتجربة المحلية ومش محتاج test ETH ولا RPC خارجي. Sepolia bonus ممكن يتعمل لو عندنا RPC وprivate key وSepolia ETH.

### لو سألت: إيه أخطر function؟

قولي:

> buyTokens لأنها بتغير state: تزود weiRaised، تعمل mint، وتحول ETH.

### لو سألت: هل في admin يقدر يسرق tokens؟

قولي:

> الadmin يقدر finalize فقط حسب الكود الحالي. الشراء والمint بيحصلوا من crowdsale حسب ETH المدفوع. وبعد fix بتاع finishMinting، minting بيتقفل بعد النهاية.

### لو سألت: إيه اللي يحصل لو المستخدم دفع 0 ETH؟

قولي:

> validPurchase بترفض لأن nonZeroPurchase لازم يبقى true.

### لو سألت: إيه اللي يحصل لو المستخدم حط address غلط في الUI؟

قولي:

> الUI بيستخدم ethers.utils.isAddress، ولو العنوان غلط بيكتب Enter a valid crowdsale address.

## 11. جملة ختام للمناقشة

> المشروع بيعرض ICO كامل محلياً: عملنا ERC20 token، crowdsale contract بcap وtime window وfinalization، نشرناه على Ganache، اختبرناه بTruffle، وعملنا UI بethers.js وMetaMask. المستخدم اشترى فعلاً 0.1 ETH وخد 1 MYT، وده اتسجل في transaction log.

