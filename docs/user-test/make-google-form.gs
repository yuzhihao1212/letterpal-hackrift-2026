/**
 * Builds the Letterpal feedback Google Form described in docs/user-test/google-form.md: one short page
 * of general impressions, filled in by the senior after trying the app on one of the 5 printed letters.
 * The Form is a normal Form in your Drive: edit it freely afterwards.
 *
 * 1. Open https://script.google.com, open or create a project, paste this whole file, and save.
 * 2. Choose makeForm and click Run. Allow it to manage your forms.
 * 3. The Execution log prints the link to fill in on the iPad and the link to edit the Form.
 * 4. In the Form's description, replace [your SIT email] with your contact.
 *
 * Running makeForm again makes a second Form. To redo an existing Form in place (same links), put its ID
 * in FORM_ID and run rebuildForm: it clears that Form's questions and builds them again.
 */
const CONTACT = '[your SIT email]';
const FORM_ID = '';

const LETTERS = [
  'A · Housing bill 建屋局账单',
  'B · Hospital bill 医院账单',
  'C · GST Voucher 消费税补助券',
  'D · CPF matching scheme 公积金配对计划',
  'E · Text message 短信',
];

function makeForm() {
  const form = FormApp.create('Letterpal Quick Feedback · Letterpal 快速反馈');
  Logger.log('Form ID: ' + form.getId());
  build(form);
  finish(form);
}

function rebuildForm() {
  if (!FORM_ID) throw new Error('Put the Form ID in FORM_ID first.');
  const form = FormApp.openById(FORM_ID);
  form.getItems().forEach((item) => form.deleteItem(item));
  build(form);
  finish(form);
}

function build(form) {
  form.setTitle('Letterpal Quick Feedback · Letterpal 快速反馈');
  form.setDescription(
    "Hello! I'm Yu ZhiHao, a Computing Science student at the Singapore Institute of Technology (SIT). " +
    "I'm testing Letterpal, an app that reads official letters aloud and says what to do. " +
    'Please try it on one sample letter, then tell me what you think.\n\n' +
    'About 3 minutes, all taps, no typing. Sample letters only, not your own. No name needed. You can stop at any time.\n\n' +
    'This project never asks for money, bank details, OTPs or your IC. If anyone does, call the ScamShield Helpline: 1799.\n' +
    'Ask to see my student card. Contact: ' + CONTACT + '\n\n' +
    '您好！我是新加坡理工大学（SIT）计算机科学系的学生 Yu ZhiHao。我在测试 Letterpal：一个把官方信件读给您听、并告诉您该怎么做的应用。' +
    '请用一封示范信试一试，然后告诉我您的看法。\n\n' +
    '大约 3 分钟，只需点选。只用示范信，不用您自己的信。不用写名字。您可以随时停止。\n\n' +
    '这个项目绝不会向您要钱、银行资料、验证码（OTP）或身份证。如果有人这样要求，请拨打 ScamShield 热线：1799。\n' +
    '可以要求看我的学生证。联系：' + CONTACT);
  form.setCollectEmail(false); // anonymous: no email collected
  form.setLimitOneResponsePerUser(false); // true would force a Google sign-in
  form.setShowLinkToRespondAgain(true);
  form.setConfirmationMessage('Thank you! 谢谢您！');
  try { form.setRequireLogin(false); } catch (e) { /* only Workspace accounts have this setting */ }

  const choice = (title, options) => form.addMultipleChoiceItem().setTitle(title).setChoiceValues(options);
  const ticks = (title, options) => form.addCheckboxItem().setTitle(title).setChoiceValues(options);
  const AGREE = ['Strongly agree 非常同意', 'Agree 同意', 'Neutral 一般', 'Disagree 不同意', 'Strongly disagree 非常不同意'];

  form.addCheckboxItem().setTitle('I agree to take part. 我同意参加。').setChoiceValues(['I agree 我同意']).setRequired(true);
  choice('Which letter did you try? 您试了哪封信？', LETTERS);
  choice('Letterpal helped me understand the letter. Letterpal 帮我看懂了这封信。', AGREE);
  choice('It was easy to use. 它很容易用。', AGREE);
  choice('Hearing it read aloud helped me. 听它读出来对我有帮助。', AGREE);
  choice('I trust what it told me. 我相信它告诉我的内容。', AGREE);
  choice('I would use it for my own letters. 我会用它看自己的信。', AGREE);
  choice("I'd like my family to see my to-dos on their phones. 我希望家人能在手机上看到我要办的事。", AGREE);
  ticks('What was most useful? Tick any. 哪些最有用？可以勾多个。', [
    'Reading it aloud 读给我听', 'Explaining it in my language 用我的语言解释',
    'Telling me what to do and by when 告诉我要做什么、什么时候之前', 'Warning me about scams 提醒我小心诈骗',
    'My family can see my to-dos 家人能看到我要办的事']);
  ticks('Who usually helps you with letters? Tick any. 通常谁帮您看信？可以勾多个。', [
    'No one 没有人', 'Family 家人', 'Friend or neighbour 朋友或邻居', 'Centre staff 中心职员', 'Other 其他']);
  choice('Your age 您的年龄', ['60–69', '70–79', '80+', 'Prefer not to say 不想说']);
  choice('The language you read best 您最会读的语言', ['中文', 'English', 'Malay', 'Tamil', 'Other 其他']);
  form.addMultipleChoiceItem().setTitle('May Yu take a photo of you using the app? 可以拍一张您使用应用的照片吗？')
    .setHelpText('For the hackathon pitch, video and project page. No name is shown, and you can ask for it to be deleted at any time. ' +
      '用于比赛简报、影片和项目网页。不附名字，可以随时要求删除。')
    .setChoiceValues(['No photo 不拍照', 'Hands and phone only 只拍手和手机', 'My face may show 可以拍到我的脸']);
}

function finish(form) {
  try { if (form.setPublished) form.setPublished(true); } catch (e) { Logger.log('Click Publish in the Form editor.'); }
  Logger.log('Fill in on the iPad: ' + form.getPublishedUrl());
  Logger.log('Edit the Form:      ' + form.getEditUrl());
}
