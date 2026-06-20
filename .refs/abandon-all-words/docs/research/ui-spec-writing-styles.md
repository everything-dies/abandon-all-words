# UI Spec Writing Styles

This note extracts the useful writing patterns from the WebdriverIO examples in
the Gherkin corpus. Those examples are valuable because they show interaction
grammar. They are not a model for our final authoring language: our specs should
avoid raw selectors and implementation-ish words such as `inputfield` when a
casual phrase like `username field` is available.

Sources:

- <https://github.com/webdriverio/cucumber-boilerplate/blob/main/src/features/githubLogin.feature>
- <https://github.com/webdriverio/cucumber-boilerplate/blob/main/src/features/checkbox.feature>
- <https://github.com/webdriverio/cucumber-boilerplate/blob/main/src/features/select.feature>

## Normalized Corpus Candidates

### Login Error

Selector-heavy source style:

~~~gherkin
Given I open the url "https://github.com/login"
And   I clear the inputfield "#login_field"
When  I add "marketionist" to the inputfield "#login_field"
And   I clear the inputfield "#password"
And   I add "1111" to the inputfield "#password"
And   I click on the button "[value='Sign in']"
Then  I expect that element "#js-flash-container .flash-error" is displayed
~~~

Human-spec style:

~~~gherkin
Given I am on the GitHub login page
And the username field is empty
When I type "marketionist" into the username field
And I type "1111" into the password field
And I click the Sign in button
Then the login error message is visible
~~~

More imperative variant:

~~~gherkin
Open the GitHub login page.
Clear the username field.
Type "marketionist" into the username field.
Clear the password field.
Type "1111" into the password field.
Click the Sign in button.
Expect the login error message to be visible.
~~~

### Checkbox State

Selector-heavy source style:

~~~gherkin
Given I open the site "/"
Then  I expect that checkbox "#checkbox" is not checked
Given the checkbox "#checkbox" is not checked
When  I click on the element "#checkbox"
Then  I expect that checkbox "#checkbox" is checked
When  I click on the element "#checkbox"
And   I click on the element "#checkbox"
Then  I expect that checkbox "#checkbox" is not checked
~~~

Human-spec style:

~~~gherkin
Given I am on the settings page
Then the newsletter checkbox is unchecked by default

Given the newsletter checkbox is unchecked
When I click the newsletter checkbox
Then the newsletter checkbox is checked

Given the newsletter checkbox is unchecked
When I click the newsletter checkbox twice
Then the newsletter checkbox is unchecked
~~~

More imperative variant:

~~~gherkin
Open the settings page.
Confirm the newsletter checkbox starts unchecked.
Click the newsletter checkbox.
Confirm the newsletter checkbox is checked.
Click the newsletter checkbox twice.
Confirm the newsletter checkbox is unchecked.
~~~

### Select Element

Selector-heavy source style:

~~~gherkin
Then I expect that element "#selectElementTest option:nth-child(2)" is not selected
When I select the 1st option for element "#selectElementTest"
Then I expect that element "#selectElementTest option:nth-child(2)" is selected
When I select the option with the name "secondOption" for element "#selectElementTest"
When I select the option with the value "third" for element "#selectElementTest"
When I select the option with the text "Option #4" for element "#selectElementTest"
~~~

Human-spec style:

~~~gherkin
Given I am on the checkout page
Then the second shipping method is not selected
When I select the second shipping method
Then the second shipping method is selected

When I select the shipping method named "secondOption"
Then the second shipping method is selected

When I select the shipping method whose value is "third"
Then the third shipping method is selected

When I select the shipping method with visible text "Option #4"
Then the fourth shipping method is selected
~~~

More imperative variant:

~~~gherkin
Open the checkout page.
Confirm the second shipping method is not selected.
Select the second shipping method.
Confirm the second shipping method is selected.
Select the shipping method named "secondOption".
Select the shipping method whose value is "third".
Select the shipping method with visible text "Option #4".
~~~

## Writing Style Dimensions

Actor style:

- `I click the Sign in button`
- `Click the Sign in button`
- `The user clicks the Sign in button`
- `Dominique clicks the Sign in button`

Action verb style:

- `open`, `visit`, `go to`, `navigate to`
- `type`, `enter`, `fill`, `add`
- `click`, `press`, `select`, `choose`
- `clear`, `empty`, `reset`

Target style:

- `the username field`
- `the Sign in button`
- `the newsletter checkbox`
- `the second shipping method`
- `the shipping method named "secondOption"`
- `the shipping method whose value is "third"`
- `the shipping method with visible text "Option #4"`

Assertion style:

- `the checkbox is checked`
- `the checkbox should be checked`
- `I should see the login error message`
- `I expect the login error message to be visible`
- `Confirm the login error message is visible`

Negation style:

- `is not checked`
- `is unchecked`
- `is not selected`
- `does not contain text`
- `starts empty`
- `has no value`

Repetition style:

- `click the checkbox twice`
- `click the checkbox two times`
- `click the checkbox, then click it again`
- two adjacent instructions: `Click the checkbox. Click the checkbox.`

Ordinal and quantity style:

- `1st option`
- `first option`
- `second shipping method`
- `option number 2`
- `two clicks`
- `twice`

Literal value style:

- quoted strings: `"marketionist"`, `"1111"`, `"Option #4"`
- path-like values: `/`, `/login`
- natural page names: `the login page`, `the checkout page`
- opaque consumer vocabulary: `secondOption`, `Sign in`

## Lexical Structures To Exercise

Action with direct object:

~~~text
Click the Sign in button.
Clear the password field.
Select the second shipping method.
~~~

Action with object and prepositional target:

~~~text
Type "marketionist" into the username field.
Add "1111" to the password field.
Select the option with visible text "Option #4".
~~~

Copular state assertion:

~~~text
The newsletter checkbox is checked.
The second shipping method is selected.
The login error message is visible.
~~~

Negative state assertion:

~~~text
The newsletter checkbox is not checked.
The newsletter checkbox is unchecked.
The second shipping method is not selected.
~~~

Expectation wrapper:

~~~text
I expect the login error message to be visible.
I should see the login error message.
Confirm the newsletter checkbox starts unchecked.
~~~

Ordinal target:

~~~text
Select the first option.
Select the 1st option.
Select option number 2.
Select the second shipping method.
~~~

Target with qualifier:

~~~text
Select the shipping method named "secondOption".
Select the shipping method whose value is "third".
Select the shipping method with visible text "Option #4".
~~~

Repeated action:

~~~text
Click the newsletter checkbox twice.
Click the newsletter checkbox two times.
Click the newsletter checkbox, then click it again.
~~~

## Assertiveness Bands

High assertiveness:

- Simple imperatives with known grammatical shape: `Click the Sign in button`.
- Copular state checks: `The checkbox is checked`.
- Negation attached to state adjectives: `is not selected`, `is unchecked`.
- Quoted literal values attached by `into`, `with`, `named`, or `value`.
- Ordinals attached to noun phrases: `second shipping method`.

Medium assertiveness:

- Expectation wrappers: `I expect that...`, `I should see...`.
- Action aliases: `type`, `enter`, `fill`, `add`.
- Repetition compressed into adverbs: `twice`.
- Target qualifiers like `whose value is "third"`.
- Scenario titles that imply a state transition: `The checkbox should deselect when clicked twice`.

Low assertiveness or diagnostic candidate:

- Implementation terms mixed into prose: `inputfield`, `element`, raw selectors.
- Opaque tokens that look like code but may be domain labels: `secondOption`.
- Typos or non-standard grammar: `a option`.
- Ambiguous references: `click it again` without a clear antecedent.
- Assertions with hidden target: `the screen displays an error`.

## Fixture Set To Add Later

- `login-human.md`: login flow using page, field, button, and error-message nouns.
- `checkbox-human.md`: default state, click transition, double-click transition.
- `select-human.md`: ordinal selection, named selection, value selection, visible-text selection.
- `style-variants.md`: same interaction expressed as first-person, imperative, user-subject, and expectation-wrapper prose.
- `assertiveness.md`: high, medium, and low-certainty variants of the same instructions.
