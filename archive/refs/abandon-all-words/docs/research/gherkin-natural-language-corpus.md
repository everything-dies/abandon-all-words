# Gherkin Natural Language Corpus

## 1. Frequent Flyer Points Transfer

Source: <https://github.com/serenity-js/serenity-js/blob/main/examples/cucumber-reporting/features/frequent_flyers/transferring_points_between_members.feature>

~~~gherkin
Feature: Transferring points between members

  As a Frequent Flyer Member
  I want to transfer points that I don't need to members of my family
  So that the points don't go to waste

  Background:

    There are two families, each with their unique family code

    Given the following Frequent Flyer members:
      | Name  | Surname | Family Code |
      | Sarah | Sparrow | FAM-101     |
      | Steve | Sparrow | FAM-101     |
      | Fred  | Falcon  | FAM-202     |

  Rule: Frequent Flyer members in the same family can transfer points

    Each family has a unique family code

    Example: Transfer points between existing members

      Sarah and Steve are members of the same family

      Given the following Frequent Flyer account balances:
        | owner | points | status-points |
        | Sarah | 100000 | 800           |
        | Steve | 50000  | 50            |
      When Sarah transfers 40000 points to Steve
      Then the accounts should be as follows:
        | owner | points | status-points |
        | Sarah | 140000 | 800           |
        | Steve | 10000  | 50            |

    Example: Transfer points between non-family members

      Sarah and Fred are members of different families

      Given the following Frequent Flyer account balances:
        | owner | points | status-points |
        | Sarah | 100000 | 800           |
        | Fred  | 20000  | 50            |
      When Sarah tries to transfer 10000 points to Fred
      Then the transfer should not be allowed

  Rule: Members cannot transfer more points than they have

    Example: Steve tries to transfer more points than he has

      Given the following Frequent Flyer account balances:
        | owner | points | status-points |
        | Sarah | 100000 | 800           |
        | Steve | 50000  | 50            |
      When Steve tries to transfer 100000 points to Sarah
      Then the transfer should not be allowed
~~~

## 2. Basic Arithmetic Operations

Source: <https://github.com/serenity-js/serenity-js/blob/main/examples/cucumber-domain-level-testing/features/arithmetic_operations/basic_operations.feature>

~~~gherkin
Feature: Basic arithmetic operations

  Background:
    Given Dominique has requested a new calculation

  Scenario: Addition

    When Dominique enters 2
     And she uses the + operator
     And she enters 3
    Then she should get a result of 5

  Scenario: Subtraction

    When Dominique enters 4
     And she uses the - operator
     And she enters 3
    Then she should get a result of 1

  Scenario: Multiplication

    When Dominique enters 2
     And she uses the * operator
     And she enters 8
    Then she should get a result of 16

  Scenario: Division

    When Dominique enters 10
     And she uses the / operator
     And she enters 2
    Then she should get a result of 5
~~~

## 3. API Calculations

Source: <https://github.com/serenity-js/serenity-js/blob/main/examples/cucumber-rest-api-level-testing/features/api/calculations.feature>

~~~gherkin
Feature: Calculations

  Scenario Outline: Calculates result of basic expressions

    When Apisitt asks for the following calculation: <expression>
    Then he should get a result of <expected_result>

    Examples: Basic expressions

      | expression | expected_result | description    |
      | 2          | 2               | Literal        |
      | 2 + 2      | 4               | Addition       |
      | 2 - 3      | -1              | Subtraction    |
      | 2 * 5      | 10              | Multiplication |
      | 5 / 2      | 2.5             | Division       |

  Scenario: Recognises order of operations

    When Apisitt asks for the following calculation: 2 + 2 * 2
    Then he should get a result of 6
~~~

## 4. Browser Interaction

Source: <https://github.com/serenity-js/serenity-js/blob/main/examples/protractor-cucumber/features/interactions.feature>

~~~gherkin
Feature: Interactions

  Scenario: Actor interacts with a website

    When Umbra navigates to the test website
    Then she should see the title of "Test Website"

  Scenario: Actor interacts with a website 2

    When Umbra navigates to the test website
    Then she should see the title of "Test Website"

  Scenario: Actor interacts with a website 3

    When Umbra navigates to the test website
    Then she should see the title of "Test Website"
~~~

## 5. Browser Interaction Outline

Source: <https://github.com/serenity-js/serenity-js/blob/main/examples/protractor-cucumber/features/outlines.feature>

~~~gherkin
Feature: Outlines

  Scenario Outline: Actor interacts with a website

    When Umbra navigates to the test website number <id>
    Then she should see the title of "Test Website number <id>"

  Examples:
    | id |
    | 1  |
    | 2  |
    | 3  |
    | 4  |
~~~

## 6. Todo Page

Source: <https://github.com/vitalets/playwright-bdd/blob/main/examples/decorators/features/todopage.feature>

~~~gherkin
Feature: Todo Page

  Background:
    Given I am on todo page

  Scenario: Empty list
    Then visible todos count is 0

  Scenario: Add todos
    When I add todo "foo"
    And I add todo "bar"
    Then visible todos count is 2

  Scenario: Complete todos
    When I add todo "foo"
    And I add todo "bar"
    And I complete todo "bar"
    And I filter todos as "Completed"
    Then visible todos count is 1

  Scenario: Remove todos
    When I add todo "foo"
    And I add todo "bar"
    And I remove todo "bar"
    Then visible todos count is 1
~~~

## 7. Users API

Source: <https://github.com/vitalets/playwright-bdd/blob/main/examples/api-testing/features/users.feature>

~~~gherkin
Feature: Users API

  Scenario: get users list
    When GET "/users"
    Then status is 200
    And response has prop "[0].name" = "Leanne Graham"
    And response array contains:
      ```
      { "id": 1, "name": "Leanne Graham" }
      ```

  Scenario: get user by id
    When GET "/users/1"
    Then response has prop "id" = 1
    And response has prop "name" = "Leanne Graham"
    And response has prop "address.city" = "Gwenborough"
    And response object matches:
      ```
      { "id": 1, "name": "Leanne Graham", "address": { "city": "Gwenborough" } }
      ```

  Scenario: create user
    When POST "/users"
      ```
      { "name": "New user" }
      ```
    Then status is 201
    And response has prop "id" = 11
~~~

## 8. Sauce Labs Login

Source: <https://github.com/testminds-com/PlayWright-Specflow/blob/main/Playwright-Specflow/src/Features/LoginFeature.feature>

~~~gherkin
@UI
Feature: Login to Sauce Labs
    Saucelabs Login

    Scenario: TC001_Successful login
        Given I am on the Sauce Labs login page
        When I log in with username "standard_user" and password "secret_sauce"
        Then I should be logged in successfully

    Scenario Outline: TC002_Invalid login attempts
        Given I am on the Sauce Labs login page
        When I log in with username "<username>" and password "<password>"
        Then I should see an error message "<errorMessage>"

        Examples:
            | username        | password       | errorMessage                                                |
            | locked_out_user | secret_sauce   | Epic sadface: Sorry, this user has been locked out          |
            | standard_user   | wrong_password | Username and password do not match any user in this service |
            | invaliduser     | secret_sauce   | Username and password do not match any user in this service |
~~~

## 9. Sauce Labs Checkout

Source: <https://github.com/testminds-com/PlayWright-Specflow/blob/main/Playwright-Specflow/src/Features/ShoppingCart.feature>

~~~gherkin
@Checkout
Feature: Checkout on Sauce Labs
    Saucelabs Checkout

  Scenario Outline: Checkout products with different user details
    Given I am logged in with valid credentials
    When I add <product> to the cart from inventory page
    And I proceed to checkout
    And I enter user details:
      | First Name | Last Name | Zip Code |
      | <firstName> | <lastName> | <zipCode> |
    Then I should complete the checkout successfully

    Examples:
      | product               | firstName  | lastName   | zipCode   |
      | Sauce Labs Backpack   | John       | Doe        | 12345     |
      | Sauce Labs Bike Light | Jane       | Smith      | 54321     |
      | Sauce Labs Bolt T-Shirt| Michael    | Johnson    | 98765     |
~~~

## 10. GitHub Search

Source: <https://github.com/webdriverio/cucumber-boilerplate/blob/main/src/features/githubSearch.feature>

~~~gherkin
Feature: Github test
    As a Developer in Test
    I want to search for webdriverio repository
    So that I can use it in my future tests

Scenario: open URL
    Given I open the url "https://github.com/"
    Then  I expect the url to contain "github.com"
    And   I expect that the title is "GitHub: Let’s build from here · GitHub"

Scenario: search for webdriverio repository
    Given I open the url "https://github.com/search"
    And   the element "[placeholder='Search GitHub']" not contains any text
    And   I clear the inputfield "[placeholder='Search GitHub']"
    And   I add "webdriverio" to the inputfield "[placeholder='Search GitHub']"
    When  I press "Enter"
~~~

## 11. GitHub Login Error

Source: <https://github.com/webdriverio/cucumber-boilerplate/blob/main/src/features/githubLogin.feature>

~~~gherkin
Feature: Github test
    As a Developer in Test
    I want to test if the github.com failed login screen displays an error

    Scenario: login with fake credentials
        Given I open the url "https://github.com/login"
        And   I clear the inputfield "#login_field"
        When  I add "marketionist" to the inputfield "#login_field"
        And   I clear the inputfield "#password"
        And   I add "1111" to the inputfield "#password"
        And   I click on the button "[value='Sign in']"
        Then  I expect that element "#js-flash-container .flash-error" is displayed
~~~

## 12. Checkbox State

Source: <https://github.com/webdriverio/cucumber-boilerplate/blob/main/src/features/checkbox.feature>

~~~gherkin
Feature: Test the selected state of a checkbox
    As a developer
    I want to be able to test the selected state of a checkbox

    Background:
        Given I open the site "/"

    Scenario: The checkbox should not be selected by default
        Then  I expect that checkbox "#checkbox" is not checked

    Scenario: The checkbox should be checked when clicked
        Given the checkbox "#checkbox" is not checked
        When  I click on the element "#checkbox"
        Then  I expect that checkbox "#checkbox" is checked

    Scenario: The checkbox should deselect when clicked twice
        Given the checkbox "#checkbox" is not checked
        When  I click on the element "#checkbox"
        And   I click on the element "#checkbox"
        Then  I expect that checkbox "#checkbox" is not checked
~~~

## 13. Select Element

Source: <https://github.com/webdriverio/cucumber-boilerplate/blob/main/src/features/select.feature>

~~~gherkin
Feature: Test select elements
    As a developer
    I want to be able to test if a certain value is selected for a certain
    select element

    Background:
        Given I open the site "/"

    Scenario: Test if we can select the second option of a select element
        Then I expect that element "#selectElementTest option:nth-child(2)" is not selected
        When I select the 1st option for element "#selectElementTest"
        Then I expect that element "#selectElementTest option:nth-child(2)" is selected

    Scenario: Test if we can select a option by its name
        Then I expect that element "#selectElementTest option:nth-child(2)" is not selected
        When I select the option with the name "secondOption" for element "#selectElementTest"
        Then I expect that element "#selectElementTest option:nth-child(2)" is selected

    Scenario: Test if we can select a option by its value
        Then I expect that element "#selectElementTest option:nth-child(3)" is not selected
        When I select the option with the value "third" for element "#selectElementTest"
        Then I expect that element "#selectElementTest option:nth-child(3)" is selected

    Scenario: Test if we can select a option by its visible text
        Then I expect that element "#selectElementTest option:nth-child(4)" is not selected
        When I select the option with the text "Option #4" for element "#selectElementTest"
        Then I expect that element "#selectElementTest option:nth-child(4)" is selected
~~~

## 14. DuckDuckGo Front Page

Source: <https://github.com/badeball/cypress-cucumber-preprocessor/blob/master/examples/esbuild-ts/cypress/e2e/duckduckgo.feature>

~~~gherkin
Feature: duckduckgo.com
  Scenario: visiting the frontpage
    When I visit duckduckgo.com
    Then I should see a search bar
~~~

## 15. React Component Rendering

Source: <https://github.com/badeball/cypress-cucumber-preprocessor/blob/master/examples/ct-vite-react-ts/cypress/component/App.feature>

~~~gherkin
Feature: App
  Scenario: render
    Given I render the component
    Then I should see the text "Hello world!"
~~~

## 16. Email Confirmation With Doc String

Source: <https://github.com/cucumber/cucumber-jvm/blob/main/cucumber-java/src/test/resources/io/cucumber/java/annotation/scenario_outline_substitution.feature>

~~~gherkin
Feature: Scenario Outline Substitution

  Scenario Outline: Email confirmation
    Given I have a user account with my name "Jojo Binks"
    When an Admin grants me <Role> rights
    Then I should receive an email with the body:
    """
    Dear Jojo Binks,
    You have been granted <Role> rights.  You are <details>. Please be responsible.
    -The Admins
    """
    Examples:
      | Role    | details                                       |
      | Manager | now able to manage your employee accounts     |
      | Admin   | able to manage any user account on the system |
~~~

## 17. French Fractional Cucumbers

Source: <https://github.com/cucumber/cucumber-jvm/blob/main/cucumber-java/src/test/resources/io/cucumber/java/annotation/french-numbers.feature>

~~~gherkin
# language: fr
Fonctionnalité: Concombres fractionnaires

  Scénario: dans la ventre
    Étant donné j'ai 5,5 concombres fractionnaires
~~~

## 18. Spanish Playwright Site

Source: <https://github.com/vitalets/playwright-bdd/blob/main/test/i18n/features/es.feature>

~~~gherkin
# language: es
Característica: Sitio de Playwright

  Escenario: Verificar título
    Dado que abro la url "https://playwright.dev"
    Cuando hago clic en el enlace "Get started"
    Entonces veo en el título "Playwright"
~~~

## 19. Russian Scenario Outline

Source: <https://github.com/vitalets/playwright-bdd/blob/main/test/i18n/features/ru.feature>

~~~gherkin
Функция: русский язык

  Контекст: подготовка
    Пусть Состояние 0
    И Состояние 000

  Сценарий: сценарий 1
    Пусть Состояние 1
    И Состояние 2
    Когда Действие 1
    И Действие 2
    То Переданный аргумент "куку" содержит 4 буквы
    * Результат 2
    И Результат 3
    Но Результат 4

  @outline
  Структура сценария: сценарий 2
    Пусть Состояние 1
    И Состояние 2
    Когда Действие 1
    И Действие 2
    То Переданный аргумент "привет" содержит 6 букв
    * Результат <тип>
    И Результат 3
    Но Результат 4

  Примеры:
    | тип |
    |  1  |
    |  2  |
~~~

## 20. Blog Publishing

Source: <https://github.com/pytest-dev/pytest-bdd>

~~~gherkin
Feature: Blog
    A site where you can publish your articles.

    Scenario: Publishing the article
        Given I'm an author user
        And I have an article

        When I go to the article page
        And I press the publish button

        Then I should not see the error message
        And the article should be published
~~~

## 21. Resource Owner

Source: <https://github.com/pytest-dev/pytest-bdd>

~~~gherkin
Feature: Resource owner
    Scenario: I'm the author
        Given I'm an author
        And I have an article

    Scenario: I'm the admin
        Given I'm the admin
        And there's an article
~~~

## 22. Blog Article Deletion

Source: <https://github.com/pytest-dev/pytest-bdd>

~~~gherkin
Feature: Blog
    Scenario: Deleting the article
        Given there is an article

        When I request the deletion of the article

        Then the request should be successful
~~~

## 23. Multiple Site Support

Source: <https://cucumber.io/docs/gherkin/reference/>

~~~gherkin
Feature: Multiple site support

  Background:
    Given a global administrator named "Greg"
    And a blog named "Greg's anti-tax rants"
    And a customer named "Dr. Bill"
    And a blog named "Expensive Therapy" owned by "Dr. Bill"

  Scenario: Dr. Bill posts to his own blog
    Given I am logged in as Dr. Bill
    When I try to post to "Expensive Therapy"
    Then I should see "Your article was published."

  Scenario: Dr. Bill tries to post to somebody else's blog, and fails
    Given I am logged in as Dr. Bill
    When I try to post to "Greg's anti-tax rants"
    Then I should see "Hey! That's not your blog!"

  Scenario: Greg posts to a client's blog
    Given I am logged in as Greg
    When I try to post to "Expensive Therapy"
    Then I should see "Your article was published."
~~~

## 24. Eating Cucumbers Outline

Source: <https://cucumber.io/docs/gherkin/reference/>

~~~gherkin
Feature: Eating cucumbers

  Scenario Outline: eating

    Given there are <start> cucumbers
    When I eat <eat> cucumbers
    Then I should have <left> cucumbers

    Examples:
      | start | eat | left |
      | 12    | 5   | 7    |
      | 20    | 5   | 15   |
~~~

## 25. Highlander Rules

Source: <https://cucumber.io/docs/gherkin/reference/>

~~~gherkin
Feature: Highlander

  Rule: There can be only One

    Example: Only One -- More than one alive

      Given there are 3 ninjas
      And there are more than one ninja alive
      When 2 ninjas meet, they will fight
      Then one ninja dies (but not me)
      And there is one ninja less alive

    Example: Only One -- One alive

      Given there is only 1 ninja alive
      Then they will live forever ;-)
~~~

## 26. Example Tokens Everywhere

Source: <https://github.com/cucumber/gherkin/blob/main/testdata/good/example_tokens_everywhere.feature>

~~~gherkin
Feature: Example tokens everywhere
  Scenario Outline: the <one>
    Given the <two>:
      """
      <three>
      """
    Given the <four>:
      | <five> |

    Examples:
      | one | two  | three | four   | five  |
      | un  | deux | trois | quatre | cinq  |
      | uno | dos  | tres  | quatro | cinco |
~~~

## 27. Data Table Cells

Source: <https://github.com/cucumber/gherkin/blob/main/testdata/good/datatables.feature>

~~~gherkin
Feature: DataTables
  Scenario: minimalistic
    Given a simple data table
      | foo | bar |
      | boz | boo |
    And a data table with a single cell
      | foo |
    And a data table with different fromatting
      |   foo|bar|    boz    |
    And a data table with an empty cell
      |foo||boz|
    And a data table with escape characters
      | foo | bar |
      | bo \z | boo\ |
~~~

## 28. Markdown Gherkin

Source: <https://github.com/cucumber/gherkin/blob/main/testdata/good/datatables.feature.md>

~~~gherkin
## Feature: DataTables
### Scenario: minimalistic
* Given a simple data table
  | foo | bar |
  | --- | --- |
  | boz | boo |
~~~
