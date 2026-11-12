import { inject, Service, signal } from "@angular/core";
import { DialogHostService } from "./dialog-host.service";
import { HttpClient } from "@angular/common/http";
import { environment } from "../../../environments/environment";
import { ApiKey, createdApiKey } from "../../shared/models/api-key";

@Service()
export class ApiKeysService {
  private dialogHostServ = inject(DialogHostService);
  private http = inject(HttpClient);
  private basedUrl = environment.ApiUrl;

  newKey = signal<string | null>(null);
  apikeys = signal<ApiKey[]>([]);

  constructor() {
    this.dialogHostServ.closed.subscribe(() => {
      this.newKey.set(null);
    });
  }

  // > C, R, D operation
  getApiKeys() {
    return this.http.get<ApiKey[]>(this.basedUrl + "apikeys");
  }

  createApiKey(name: string) {
    return this.http.post<createdApiKey>(this.basedUrl + "apikeys", { name });
  }

  deleteApiKey(id: number) {
    return this.http.delete(this.basedUrl + "apiKeys/" + id);
  }

  loadApiKeys() {
    this.getApiKeys().subscribe((response) => {
      this.apikeys.set(response);
    });
  }
}
