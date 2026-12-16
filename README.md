# Quizmaster

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 22.3.0.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Quiz, tests et examens

L’application conserve les comptes, quiz, résultats, liste des étudiants autorisés et préférences de langue dans le stockage local du navigateur. Connectez-vous comme professeur avec `prof@est.ma` / `prof123`, puis ajoutez un étudiant depuis « Gestion des étudiants ». Un étudiant peut se connecter uniquement avec l’e-mail et le numéro Apogée à 7 chiffres correspondant à une entrée de cette liste. Cette authentification locale est destinée à la démonstration et ne remplace pas une authentification sécurisée côté serveur.

Les données de démonstration sont dans `public/assets/quiz.json` et les traductions dans `public/assets/i18n/`. Lancer `npm start` pour le serveur, `npm run build` pour vérifier la compilation et `npm test -- --watch=false` pour exécuter les tests.

Les nouveaux quiz doivent avoir entre 10 et 40 questions. Chaque résultat affiche la note ramenée sur 20; l'historique affiche aussi la moyenne générale des tentatives.

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
