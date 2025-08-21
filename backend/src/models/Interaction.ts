export type TypeInteraction = 'clic' | 'scroll' | 'formulaire' | 'video' | 'autre';

export interface IInteraction {
  id_interaction?: number;
  id_session: string;
  id_visiteur: string;
  id_page_vue: number;
  type_interaction: TypeInteraction;
  cible_element?: string;
  valeur_interaction?: string;
  date_heure: Date;
}

export class Interaction {
  public id_interaction?: number;
  public id_session: string;
  public id_visiteur: string;
  public id_page_vue: number;
  public type_interaction: TypeInteraction;
  public cible_element?: string;
  public valeur_interaction?: string;
  public date_heure: Date;

  constructor(data: IInteraction) {
    this.id_interaction = data.id_interaction;
    this.id_session = data.id_session;
    this.id_visiteur = data.id_visiteur;
    this.id_page_vue = data.id_page_vue;
    this.type_interaction = data.type_interaction;
    this.cible_element = data.cible_element;
    this.valeur_interaction = data.valeur_interaction;
    this.date_heure = data.date_heure;
  }

  public static fromDatabase(row: any): Interaction {
    return new Interaction({
      id_interaction: row.id_interaction,
      id_session: row.id_session,
      id_visiteur: row.id_visiteur,
      id_page_vue: row.id_page_vue,
      type_interaction: row.type_interaction as TypeInteraction,
      cible_element: row.cible_element,
      valeur_interaction: row.valeur_interaction,
      date_heure: new Date(row.date_heure)
    });
  }

  public toJSON(): IInteraction {
    return {
      id_interaction: this.id_interaction,
      id_session: this.id_session,
      id_visiteur: this.id_visiteur,
      id_page_vue: this.id_page_vue,
      type_interaction: this.type_interaction,
      cible_element: this.cible_element,
      valeur_interaction: this.valeur_interaction,
      date_heure: this.date_heure
    };
  }
}
