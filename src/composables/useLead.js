import { ref, shallowRef } from 'vue'

/**
 * Projet commencé dans « Et si c'était votre site ? » : `{ brand, need }`, transmis au formulaire de
 * contact quand le visiteur clique sur « Continuer ». `need` est un choix de la première question.
 */
export const lead = shallowRef(null)

/** Avancée du formulaire, affichée sur le laptop du pied de page : questions passées, 6 = envoyé. */
export const formProgress = ref(0)
