/**
 * Builds the Letterpal user test Google Form described in docs/user-test/google-form.md.
 *
 * 1. Open https://script.google.com and click New project.
 * 2. Delete the sample code, paste this whole file, and save.
 * 3. Choose makeForm in the toolbar and click Run. Allow it to manage your forms
 *    (it's your own script; if Google says it isn't verified, click Advanced, then Go to the project).
 * 4. The Execution log prints two links: one to fill in on the iPad, one to edit the Form.
 *
 * Running it again makes a second, separate Form.
 */
function makeForm() {
  const form = FormApp.create('Letterpal Quick Feedback · Letterpal 快速反馈');
  form.setDescription('No name needed. 不用写名字。');
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false); // true would force a Google sign-in
  form.setShowLinkToRespondAgain(true);   // start the next person straight away
  form.setProgressBar(true);
  form.setConfirmationMessage('Thank you! 谢谢您！');
  try { form.setRequireLogin(false); } catch (e) { /* only Workspace accounts have this setting */ }

  const choices = (item, labels) => item.setChoiceValues(labels);

  // Section 1: interviewer
  const agreed = form.addMultipleChoiceItem()
    .setTitle('Did they agree to take part?')
    .setHelpText('No: submit straight away, so refusals are counted.')
    .setRequired(true);
  choices(form.addMultipleChoiceItem().setTitle('Age band'),
    ['60–69', '70–79', '80+', "Didn't say"]);
  choices(form.addMultipleChoiceItem().setTitle('Language they read best'),
    ['中文', 'English', 'Malay', 'Tamil', 'Other']);
  choices(form.addMultipleChoiceItem().setTitle('Letter WITHOUT the app')
    .setHelpText('Alternate: 1st, 3rd, 5th person HDB; 2nd, 4th, 6th Hospital.'),
    ['HDB', 'Hospital']);
  choices(form.addMultipleChoiceItem().setTitle('Without the app, they got')
    .setHelpText('HDB: $1,240.50 by 19 Dec 2026. Hospital: $860 (not $3,420) by 28 Dec 2026.'),
    ['Amount and date', 'Amount only', 'Date only', 'Neither, or gave up']);
  choices(form.addMultipleChoiceItem().setTitle('With the app, they got'),
    ['Amount and date', 'Amount only', 'Date only', 'Neither, or gave up', 'The app failed']);
  choices(form.addMultipleChoiceItem().setTitle('With the app, the letter came in by'),
    ['A photo they took', 'The sample button']);
  choices(form.addMultipleChoiceItem().setTitle('Scam SMS, with the app, they would'),
    ['Stay safe (ignore it, call 1799, ask family or the police)',
     'Act unsafely (call the number, tap the link, pay, reply)',
     'Not sure']);

  // Section 2: the senior
  form.addPageBreakItem()
    .setTitle('请您回答 · Your turn')
    .setHelpText('Tap one answer for each line. 每一行选一个答案。');
  choices(form.addMultipleChoiceItem().setTitle('It was easy to use. 它很容易用。'),
    ['Yes 是', 'Not sure 不确定', 'No 不是']);
  choices(form.addMultipleChoiceItem().setTitle('I would use it for my own letters. 我会用它看自己的信。'),
    ['Yes 会', 'Not sure 不确定', 'No 不会']);
  choices(form.addMultipleChoiceItem().setTitle("I'd like my family to see my to-dos on their phones. 我希望家人能在手机上看到我要办的事。"),
    ['Yes 是', 'Not sure 不确定', 'No 不是']);

  // Section 3: interviewer again
  form.addPageBreakItem().setTitle('Interviewer');
  choices(form.addMultipleChoiceItem().setTitle('Photo'),
    ['None', 'Hands only', 'Face (strip kept)']);
  form.addParagraphTextItem()
    .setTitle('Anything they said, word for word')
    .setHelpText("Nothing that identifies the person.");

  // "No" submits at once; "Yes" carries on to the next question.
  agreed.setChoices([
    agreed.createChoice('Yes', FormApp.PageNavigationType.CONTINUE),
    agreed.createChoice('No', FormApp.PageNavigationType.SUBMIT),
  ]);

  // Newer Forms start unpublished; publish if this account supports it.
  try { if (form.setPublished) form.setPublished(true); } catch (e) { Logger.log('Click Publish in the Form editor.'); }

  Logger.log('Fill in on the iPad: ' + form.getPublishedUrl());
  Logger.log('Edit the Form:      ' + form.getEditUrl());
}
