# Frontend Angular

Sous-projet Angular de l'application `Assistant Frais Reels`.

## Commandes utiles

```powershell
npm start
npm run build
npm test -- --run
```

## Notes

- le proxy de dev est configure dans `proxy.conf.json` ;
- l'URL API est resolue en relatif pour fonctionner avec le proxy en dev et le backend en production ;
- le point d'entree principal est `src/app/features/tax-helper/`.
