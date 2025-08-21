export interface ILogAdmin {
  id_log?: number;
  id_utilisateur?: number;
  action: string;
  table_affectee: string;
  id_enregistrement?: string;
  anciennes_valeurs?: any;
  nouvelles_valeurs?: any;
  adresse_ip?: string;
  date_action: Date;
}

export class LogAdmin {
  public id_log?: number;
  public id_utilisateur?: number;
  public action: string;
  public table_affectee: string;
  public id_enregistrement?: string;
  public anciennes_valeurs?: any;
  public nouvelles_valeurs?: any;
  public adresse_ip?: string;
  public date_action: Date;

  constructor(data: ILogAdmin) {
    this.id_log = data.id_log;
    this.id_utilisateur = data.id_utilisateur;
    this.action = data.action;
    this.table_affectee = data.table_affectee;
    this.id_enregistrement = data.id_enregistrement;
    this.anciennes_valeurs = data.anciennes_valeurs;
    this.nouvelles_valeurs = data.nouvelles_valeurs;
    this.adresse_ip = data.adresse_ip;
    this.date_action = data.date_action;
  }

  public static fromDatabase(row: any): LogAdmin {
    return new LogAdmin({
      id_log: row.id_log,
      id_utilisateur: row.id_utilisateur,
      action: row.action,
      table_affectee: row.table_affectee,
      id_enregistrement: row.id_enregistrement,
      anciennes_valeurs: row.anciennes_valeurs ? JSON.parse(row.anciennes_valeurs) : null,
      nouvelles_valeurs: row.nouvelles_valeurs ? JSON.parse(row.nouvelles_valeurs) : null,
      adresse_ip: row.adresse_ip,
      date_action: new Date(row.date_action)
    });
  }

  public toJSON(): ILogAdmin {
    return {
      id_log: this.id_log,
      id_utilisateur: this.id_utilisateur,
      action: this.action,
      table_affectee: this.table_affectee,
      id_enregistrement: this.id_enregistrement,
      anciennes_valeurs: this.anciennes_valeurs,
      nouvelles_valeurs: this.nouvelles_valeurs,
      adresse_ip: this.adresse_ip,
      date_action: this.date_action
    };
  }
}
