"use strict";
/* ============================================================
   JENNICO — configuration de la synchronisation
   ------------------------------------------------------------
   Un seul point à brancher : collez ici l'URL du script Google
   (Apps Script) qui lit/écrit le fichier Drive partagé.
   Tant que c'est vide, l'appli fonctionne sur ce téléphone
   (repli local + file d'attente), prête à synchroniser.
   Contrat attendu du script (détail complet : data:application/octet-stream;base64,IyBKZW5uICsgTmljbyDigJQgZMOpcGxvaWVtZW50IEdpdEh1YiBQYWdlcywgc3luY2hybyBldCBQV0EKCsOJdGF0IGhvbm7DqnRlIGF1IDE0LzEyLzIwMjYgOiBsZSBjb2RlIGVzdCBwcsOqdCwgbWFpcyBsYSBzeW5jaHJvIHLDqWVsbGUKbidlc3QgKipwYXMgZW5jb3JlIGJyYW5jaMOpZSoqIChgQ09ORklHLlNZTkNfVVJMYCBlc3QgdmlkZSBkYW5zCmBpbmRleC5odG1sYCkuIEVuIGF0dGVuZGFudCwgY2hhcXVlIHTDqWzDqXBob25lIGdhcmRlIHNlcyBkb25uw6llcwpsb2NhbGVtZW50IChwYXN0aWxsZSDCqyBFbnJlZ2lzdHLDqSBpY2kgwrspIGV0IHJpZW4gbmUgc2UgcGVyZCA6IGxhIGZpbGUKZCdhdHRlbnRlIHBhcnRpcmEgZMOocyBsZSBicmFuY2hlbWVudC4gTmUgcGFzIGFubm9uY2VyIMKrIMOnYSBzeW5jaHJvbmlzZSDCuwphdmFudCBsZSB0ZXN0IGRlIGJvdXQgZW4gYm91dCBjaS1kZXNzb3VzLgoKIyMgRG9zc2llcnMgc8OpcGFyw6lzIOKAlCBuZSByaWVuIG3DqWxhbmdlcgoKLSBEw6lww7R0IEdpdEh1YiAqKnPDqXBhcsOpKiogOiBgamVubi1uaWNvYCAobm91dmVhdSwgR2l0SHViIFBhZ2VzIGFjdGl2w6kpLgogIFJpZW4gZGUgY29tbXVuIGF2ZWMgYGRpY3RlZXMtZGUtY2FtaWxsZWAgbmkgYG1lbW9pcmUtcGVyc29gLgotIEZpY2hpZXIgRHJpdmUgKipzw6lwYXLDqSoqIDogYEplbm4gKyBOaWNvIC0gZG9ubmVlcy5qc29uYCAodW4gc2V1bCBmaWNoaWVyLAogIGRhbnMgbGUgY29tcHRlIEdvb2dsZSBkZSBOaWNvbGFzKS4KLSBTY3JpcHQgR29vZ2xlIEFwcHMgU2NyaXB0ICoqc8OpcGFyw6kqKiA6IGBKZW5uICsgTmljbyAtIHN5bmNocm9gCiAgKGTDqXBsb3nDqSBlbiBhcHBsaWNhdGlvbiB3ZWIsIGFjY8OocyDCqyB0b3V0IGxlIG1vbmRlIGF2ZWMgbGUgbGllbiDCuywKICBleMOpY3V0aW9uIGVuIHRhbnQgcXVlIE5pY29sYXMg4oCUIEplbm4gbidhIGF1Y3VuIGNvbXB0ZSDDoCBjcsOpZXIpLgoKIyMgQXJib3Jlc2NlbmNlIGR1IGTDqXDDtHQgamVubi1uaWNvCgpgYGAKaW5kZXguaHRtbCAgICAgICAgICAgIChjb3BpZSBkZSBsJ2FwcGxpKQpzdy5qcyAgICAgICAgICAgICAgICAgKGNvcGllIGRlIGFzc2V0cy9zdy5qcywgw4AgTEEgUkFDSU5FIDogdW4gc2VydmljZQogICAgICAgICAgICAgICAgICAgICAgIHdvcmtlciBuZSBjb250csO0bGUgcXVlIGxlcyBwYWdlcyBzb3VzIHNvbiBkb3NzaWVyKQphc3NldHMvCiAgbWFuaWZlc3QuanNvbiAgICAgICAocmVzdGUgZGFucyBhc3NldHMvIDogc3RhcnRfdXJsIGV0IHNjb3BlIHZhbGVudAogICAgICAgICAgICAgICAgICAgICAgICIuLi8iLCBkb25jIGxhIHJhY2luZSBkdSBkw6lww7R0IDsgbGVzIGljw7RuZXMgc2UKICAgICAgICAgICAgICAgICAgICAgICByw6lzb2x2ZW50IGRhbnMgYXNzZXRzLykKICBpY29uLTE5Mi5wbmcgIGljb24tNTEyLnBuZyAgYXBwbGUtdG91Y2gtaWNvbi5wbmcKICBhdmF0YXItamVubi53ZWJwICBhdmF0YXItbmljby53ZWJwICBjb3VwbGUud2VicCAgY291cGxlLWJhbm5lci5qcGcKICBzdy5qcyAgREVQTE9JRU1FTlQubWQgICAoc291cmNlcywgY29uc2VydsOpZXMgcG91ciByw6lmw6lyZW5jZSkKYGBgCgpMZSBsaWVuIEdpdEh1YiBQYWdlcyBuZSBjaGFuZ2VyYSBwbHVzIGVuc3VpdGUgOiBsZXMgbWlzZXMgw6Agam91ciBzZQpmb250IGVuIHJlcG91c3NhbnQgYGluZGV4Lmh0bWxgIChldCBlbiBpbmNyw6ltZW50YW50IGBWRVJTSU9OYCBkYW5zCmBzdy5qc2ApLCBsZSBuYXZpZ2F0ZXVyIGTDqXRlY3RlIGxhIG5vdXZlbGxlIHZlcnNpb24gw6AgbCdvdXZlcnR1cmUsCmxhIHTDqWzDqWNoYXJnZSBlbiBhcnJpw6hyZS1wbGFuIGV0IGwnYXBwbGkgYWZmaWNoZSDCqyBOb3V2ZWxsZSB2ZXJzaW9uCnByw6p0ZSDCuyBhdmVjIHVuIGJvdXRvbiAqKk1ldHRyZSDDoCBqb3VyKiogKG91IGFwcGxpY2F0aW9uIGF1dG9tYXRpcXVlCmF1IHByb2NoYWluIGxhbmNlbWVudCkuIEF1Y3VuIFBsYXkgU3RvcmUsIGF1Y3VuIGNvbXB0ZS4KCkluc3RhbGxhdGlvbiBzdXIgU2Ftc3VuZyBHYWxheHkgOiBvdXZyaXIgbGUgbGllbiBkYW5zIENocm9tZSDihpIKbWVudSDii64g4oaSIMKrIEluc3RhbGxlciBsJ2FwcGxpY2F0aW9uIMK7IChvdSBsZSBib3V0b24gSW5zdGFsbGVyIGRhbnMKbCdhcHBsaSkuIEljw7RuZSBKZW5uICsgTmljbyBzdXIgbCfDqWNyYW4gZCdhY2N1ZWlsLCBwbGVpbiDDqWNyYW4sCmZvbmN0aW9ubmUgaG9ycyBsaWduZSBncsOiY2UgYXUgY2FjaGUgZHUgc2VydmljZSB3b3JrZXIuCgojIyBDb250cmF0IGRlIHN5bmNocm8gKGxlIHNldWwgcG9pbnQgw6AgYnJhbmNoZXIpCgpEYW5zIGBpbmRleC5odG1sYCwgcmVtcGxpciBgQ09ORklHLlNZTkNfVVJMYCBhdmVjIGwnVVJMIGAvZXhlY2AgZHUKc2NyaXB0IEFwcHMgU2NyaXB0IGTDqWRpw6kuIExlIHNjcmlwdCBkb2l0IHLDqXBvbmRyZSA6CgotIGBHRVQgIDx1cmw+P2FjdGlvbj1sb2FkYCDihpIgYHsgIm9rIjogdHJ1ZSwgImRhdGEiOiB7IOKApiB9IH1gCiAgKGxlIGNvbnRlbnUgSlNPTiBkdSBmaWNoaWVyIERyaXZlLCBvdSBge31gIHMnaWwgZXN0IHZpZGUpCi0gYFBPU1QgPHVybD5gIGNvcnBzIGB7ICJhY3Rpb24iOiAic2F2ZSIsICJkYXRhIjogeyDigKYgfSB9YAogIChlbnZvecOpIGVuIGB0ZXh0L3BsYWluYCBwb3VyIMOpdml0ZXIgbGUgcHLDqWZsaWdodCBDT1JTKQogIOKGkiBgeyAib2siOiB0cnVlIH1gLCBhcHLDqHMgw6ljcml0dXJlIGR1IGZpY2hpZXIgRHJpdmUuCgpDw7R0w6kgYXBwbGksIGTDqWrDoCBpbXBsw6ltZW50w6kgOiBjaGFyZ2VtZW50LCBmdXNpb24gw6lsw6ltZW50IHBhciDDqWzDqW1lbnQKKGxlIGB1cGRhdGVkQXRgIGxlIHBsdXMgcsOpY2VudCBnYWduZSwgc3VwcHJlc3Npb25zIGNvbnNlcnbDqWVzIGVuCnRvbWJzdG9uZXMgYGRlbGV0ZWQ6dHJ1ZWAsIGxpc3RlcyBmdXNpb25uw6llcyBpdGVtIHBhciBpdGVtLCBodW1ldXJzIC8KZ2FyZGUgZGUgbnVpdCAvIGFib25uZW1lbnRzIHB1c2ggcGFyIHBlcnNvbm5lKSwgcsOpLcOpY3JpdHVyZSBkdSB0b3V0LAp0b3V0ZXMgbGVzIDMwIHMgZXQgw6AgY2hhcXVlIHJldG91ciBhdSBwcmVtaWVyIHBsYW4uIEF1Y3VuIMOpY3Jhc2VtZW50CnBvc3NpYmxlIGVudHJlIGxlcyBkZXV4IHTDqWzDqXBob25lcy4KCkRvbm7DqWVzIHN5bmNocm9uaXPDqWVzIDogY291cnNlcywgbm90ZXMsIGxpc3RlcywgdMOiY2hlcywgaWTDqWVzLApjxZN1cnMvbWVzc2FnZXMgdGVuZHJlcywgaHVtZXVycywgZGF0ZXMsIHLDqXBvbnNlcyBkdSBqb3VyLCBkZW1hbmRlcwpkZSByZWxhaXMsIGdhcmRlIGRlIG51aXQgQWxpY2UsIHBvaW50cywgcsOpY29tcGVuc2VzLCBhYm9ubmVtZW50cyBwdXNoLgpQaG90b3Mgc291dmVuaXIgOiBpbmNsdXNlcyBlbiBiYXNlNjQgcsOpZHVpdCAoNzAwIHB4IG1heCkgZGFucyBsZXMKbWVzc2FnZXMgc3VycHJpc2Ug4oCUIHN1cnZlaWxsZXIgbGEgdGFpbGxlIGR1IGZpY2hpZXIgRHJpdmUuCgojIyBOb3RpZmljYXRpb25zIGluc3RhbnRhbsOpZXMgKMOpdGFwZSBzdWl2YW50ZSkKCkxlIHNlcnZpY2Ugd29ya2VyIGfDqHJlIGTDqWrDoCBgcHVzaGAgZXQgYG5vdGlmaWNhdGlvbmNsaWNrYC4gSWwgcmVzdGUgOgpnw6luw6lyZXIgdW5lIHBhaXJlIGRlIGNsw6lzIFZBUElELCBtZXR0cmUgbGEgY2zDqSBwdWJsaXF1ZSBkYW5zCmBDT05GSUcuUFVTSC5WQVBJRF9QVUJMSUNfS0VZYCwgZXQgdW4gcmVsYWlzIGQnZW52b2kgcXVpIGxpdCBsZXMKYWJvbm5lbWVudHMgZGFucyBgc3RhdGUucHVzaFN1YnNgIGR1IGZpY2hpZXIgRHJpdmUgZXQgZW52b2llIGxhCm5vdGlmaWNhdGlvbiDDoCBsJ2F1dHJlIHTDqWzDqXBob25lIMOgIGNoYXF1ZSDDqWNyaXR1cmUgKGPFk3VycyArIHJlbGFpcykuCkVuIGF0dGVuZGFudCwgbCdhbGVydGUgcydhZmZpY2hlIGTDqHMgbCdvdXZlcnR1cmUgLyBsYSBzeW5jaHJvLgoKIyMgVGVzdCBkZSBib3V0IGVuIGJvdXQgYXZhbnQgZGUgZGlyZSDCqyDDp2EgbWFyY2hlIMK7CgoxLiBEw6lwbG95ZXIgbGUgZMOpcMO0dCwgbGUgZmljaGllciBEcml2ZSBldCBsZSBzY3JpcHQgOyByZW1wbGlyCiAgIGBDT05GSUcuU1lOQ19VUkxgIDsgcG91c3Nlci4KMi4gQ29udGV4dGUgQSAoTmljb2xhcykgOiBham91dGVyIHVuZSBjb3Vyc2UsIGVudm95ZXIgdW4gY8WTdXIsCiAgIGRlbWFuZGVyIHVuIHJlbGFpcy4gVsOpcmlmaWVyIGxlIGZpY2hpZXIgRHJpdmUgbWlzIMOgIGpvdXIuCjMuIENvbnRleHRlIEIgKEplbm4sIGF1dHJlIG5hdmlnYXRldXIvcHJvZmlsKSA6IG91dnJpciBsZSBsaWVuLAogICBjaG9pc2lyIEplbm4g4oaSIGxhIGNvdXJzZSwgbGUgY8WTdXIgcGxlaW4gw6ljcmFuIGV0IGxhIGRlbWFuZGUgZGUKICAgcmVsYWlzIGRvaXZlbnQgYXBwYXJhw650cmUgOyBwcmVuZHJlIGxlIHJlbGFpcy4KNC4gUmV0b3VyIGNvbnRleHRlIEEgOiBsJ2FjY3Vzw6kgwqsgSmUgcHJlbmRzIGxlIHJlbGFpcyDCuyBzJ2FmZmljaGUsCiAgIGxlcyBwb2ludHMgc29udCBjb21wdMOpcyBkZXMgZGV1eCBjw7R0w6lzLgo1LiBDb3VwZXIgbGUgcsOpc2VhdSwgbW9kaWZpZXIsIHJlY29ubmVjdGVyIDogbGEgZmlsZSBkJ2F0dGVudGUgcGFydAogICBldCBsJ2F1dHJlIGNvbnRleHRlIHJlw6dvaXQuCjYuIEluc3RhbGxlciBsYSBQV0Egc3VyIHVuIFNhbXN1bmcsIHBvdXNzZXIgdW5lIGZhdXNzZSBub3V2ZWxsZQogICB2ZXJzaW9uIChpbmNyw6ltZW50ZXIgYFZFUlNJT05gKSwgcm91dnJpciA6IGJhbm5pw6hyZQogICDCqyBOb3V2ZWxsZSB2ZXJzaW9uIHByw6p0ZSDCuywgYm91dG9uIGZvbmN0aW9ubmVsLCBob3JzIGxpZ25lIE9LLgoKIyMgTWlzZSDDoCBqb3VyIDE0LzEyLzIwMjYg4oCUIGpldXgsIGTDqWZpcywgwqsgRW50cmUgbm91cyDCuywgb3B0aW1pc2F0aW9uCgpOb3V2ZWF1IGRhbnMgbCdhcHBsaSAoYWNjdWVpbCBpbmNoYW5nw6ksIHRvdXQgZGFucyBsJ29uZ2xldCAqKkpldXgqKikgOgpkw6lmaSBkdSBqb3VyLCBhY3Rpb24gb3UgdsOpcml0w6kgZG91Y2UsIHF1aXogwqsgVHUgbWUgY29ubmFpcyA/IMK7IMOgIHLDqXBvbnNlcwpzY2VsbMOpZXMsIG1vdCBzZWNyZXQgw6AgZGV2aW5lciwgY2hhc3NlIGF1IHRyw6lzb3Igw6AgbGEgbWFpc29uLCBkdWVsCnBpZXJyZS1mZXVpbGxlLWNpc2VhdXggc2VjcmV0LCBkw6kgZGVzIGVudmllcywgYmluZ28gY291cGxlIGhlYmRvbWFkYWlyZSwKY2Fwc3VsZSB0ZW1wb3JlbGxlIHNjZWxsw6llIGp1c3F1J8OgIHNhIGRhdGUsIGTDqWZpcyBkZSBsYSBzZW1haW5lCih0ZW5kcmVzc2UgLyBtYWlzb24gLyBzb3J0aWUgLyBzZW1haW5lKSBhdmVjIHBvaW50cyBldCByw6ljb21wZW5zZXMKZMOpYmxvcXXDqWVzLiBQYXNzYWdlIHNlY3JldCA6IHRvdWNoZXIgNSBmb2lzIGxlIGPFk3VyIGVudHJlIGxlcyBhdmF0YXJzCmRlIGwnYWNjdWVpbC4gVG91cyBjZXMgamV1eCBzZSBzeW5jaHJvbmlzZW50IHZpYSBgc3RhdGUuZ2FtZXNgLCBmdXNpb25uw6lzCioqZ2VzdGUgcGFyIHBlcnNvbm5lKiogKGxlcyBkZXV4IGNvdXBzIGQndW4gZHVlbCwgbGVzIGRldXggwqsgZmFpdCDCuyBkJ3VuCmTDqWZpLCBsZXMgZXNzYWlzIGR1IG1vdCBzZWNyZXQgbmUgcyfDqWNyYXNlbnQgamFtYWlzKS4KCkVzcGFjZSAqKsKrIEVudHJlIG5vdXMgwrsqKiAoYWR1bHRlcywgY29uc2VudGVtZW50IGQnYWJvcmQpIDogZMOpc2FjdGl2w6kgcGFyCmTDqWZhdXQsIGFjdGl2YXRpb24gZXhwbGljaXRlIGRlcyBkZXV4IGPDtHTDqXMgKGNoYWN1biBsZSBzaWVuLCByw6l2b2NhYmxlIMOgCnRvdXQgaW5zdGFudCksIHB1aXMgY29kZSBQSU4gNC02IGNoaWZmcmVzIChoYXNoIHNpbXBsZSBzeW5jaHJvbmlzw6kgOiB1bgp2ZXJyb3UgZGUgcHVkZXVyLCBwYXMgdW4gY29mZnJlLWZvcnQpLiBEw6lmaXMgc2Vuc3VlbHMsIHF1ZXN0aW9ucyBpbnRpbWVzLApkw6lzIGRlcyBlbnZpZXMg4oCUIHRpcmFnZXMgKipsb2NhdXggdW5pcXVlbWVudCoqLCBqYW1haXMgc3luY2hyb25pc8OpcywKamFtYWlzIG5vdGlmacOpcywgYXVjdW4gcG9pbnQuIEJvdXRvbnMgUGFzc2VyIC8gVmVycm91aWxsZXIgaW1tw6lkaWF0cyA7CnJldmVycm91aWxsYWdlIGF1dG9tYXRpcXVlIGFwcsOocyAzIG1pbnV0ZXMsIMOgIGxhIHNvcnRpZSBkZSBsJ29uZ2xldCBldApxdWFuZCBsJ2FwcGxpIHBhc3NlIGVuIGFycmnDqHJlLXBsYW4uIExlIHJlbGFpcyBwdXNoIG5lIGRvaXQgamFtYWlzCmFubm9uY2VyIHF1b2kgcXVlIGNlIHNvaXQgZGUgY2V0IGVzcGFjZSAocGF5bG9hZCBnw6luw6lyaXF1ZSB1bmlxdWVtZW50LApldCBzZXVsZW1lbnQgcG91ciBjxZN1cnMvcmVsYWlzKS4KClNjcmlwdCBHb29nbGUgcHLDqnQgw6AgY29sbGVyIDogYGFzc2V0cy9qZW5uLW5pY28tc3luYy5nc2AgKHZlcnJvdQpkJ8OpY3JpdHVyZSBMb2NrU2VydmljZSwgdmFsaWRhdGlvbiwgZ2FyZGUgZGUgdGFpbGxlLCBjb250cmF0IEdFVC9QT1NUCmNpLWRlc3N1cykuIElsIG5lIHJlc3RlIMOgIFplbGRhIHF1ZSA6IGNyw6llciBsZSBkw6lww7R0IGBqZW5uLW5pY29gLCBsZQpwcm9qZXQgQXBwcyBTY3JpcHQgZMOpZGnDqSwgZMOpcGxveWVyIGVuIGFwcGxpY2F0aW9uIHdlYiwgY29sbGVyIGwnVVJMCmAvZXhlY2AgZGFucyBgQ09ORklHLlNZTkNfVVJMYCwgcG91c3NlciwgcHVpcyBsZSB0ZXN0IGRlIGJvdXQgZW4gYm91dC4KQXVjdW5lIFVSTCBuJ2VzdCBpbnZlbnTDqWUgaWNpIDogdGFudCBxdWUgYFNZTkNfVVJMYCBlc3QgdmlkZSwgcGFzdGlsbGUKwqsgRW5yZWdpc3Ryw6kgaWNpIMK7IGV0IGZpbGUgZCdhdHRlbnRlIGxvY2FsZS4KCk9wdGltaXNhdGlvbnMgOiBpbWFnZXMgYWxsw6lnw6llcyAoYmFubmnDqHJlIDI2NOKGkjExMiBLbyBlbiAxMjgww5c3MjAsCmNvdXBsZSAyMjTihpI4NCBLbywgYXZhdGFycyB+ODDihpJ+MzQgS28pLCBkaW1lbnNpb25zIGTDqWNsYXLDqWVzICsKYGZldGNocHJpb3JpdHlgIHN1ciBsYSBiYW5uacOocmUgKHBhcyBkZSBzYXV0IGRlIG1pc2UgZW4gcGFnZSksIHN5bmNocm8KYXZlYyB0aW1lb3V0IDEyIHMsIG5vdXZlbCBlc3NhaSBhdXRvbWF0aXF1ZSBhdmVjIHJlY3VsICgyIHMg4oaSIDYwIHMpLApmaWxlIGQnYXR0ZW50ZSBzaSB1bmUgbW9kaWZpY2F0aW9uIGFycml2ZSBwZW5kYW50IHVuIGVudm9pIChqYW1haXMKZCdlZmZhY2VtZW50IHByw6ltYXR1csOpIGRlIGwnw6l0YXQgwqsgZW4gYXR0ZW50ZSDCuyksIGhvcnMgbGlnbmUgZ8OpcsOpIHBhcgpsZSBzZXJ2aWNlIHdvcmtlciAoY2FjaGUgYGplbm5pY28tdjVgKS4KClRlc3RzIGF1dG9tYXRpc8OpcyBkdSBjb2RlIHLDqWVsIChmdXNpb24gZXh0cmFpdGUgZGUgYGluZGV4Lmh0bWxgLApkZXV4IHByb2ZpbHMgc2ltdWzDqXMpIDogYWpvdXRzIHBhcmFsbMOobGVzIGhvcnMgbGlnbmUgcHVpcyByZXRvdXIKcsOpc2VhdSwgZMOpZmkgY29jaMOpIGRlcyBkZXV4IGPDtHTDqXMsIGR1ZWwgYXZlYyBkZXV4IGNvdXBzIHNpbXVsdGFuw6lzLApjb25zZW50ZW1lbnRzIMKrIEVudHJlIG5vdXMgwrsgZGVzIGRldXggY8O0dMOpcywgc3VwcHJlc3Npb24gdG9tYnN0b25lLAplc3NhaXMgKyByw6lzb2x1dGlvbiBkdSBtb3Qgc2VjcmV0LCBpZGVtcG90ZW5jZSDigJQgdG91cyB2ZXJ0cyBsZQoxNC8xMi8yMDI2LiBSZXN0ZSBsZSB0ZXN0IHLDqWVsIGVudHJlIGxlcyBkZXV4IFNhbXN1bmcgYXByw6hzIGJyYW5jaGVtZW50Lgo=) :
     GET  <url>?action=load            -> { ok:true, data:{...} }
     POST <url>  {action:"save",data}  -> { ok:true }
   Le script lit/écrit UN fichier Drive dédié « Jenn + Nico - donnees.json »,
   dans un dépôt GitHub séparé « jenn-nico » : rien de commun avec
   dictees-de-camille ni memoire-perso. Tant que SYNC_URL est vide,
   la synchro n’est PAS active : chaque téléphone garde ses données
   localement (pastille « Enregistré ici ») et la file d’attente partira
   dès le branchement. La fusion se fait élément par élément
   (updatedAt le plus récent gagne, suppressions en tombstones),
   donc aucun écrasement entre les deux téléphones.
   ============================================================ */
var CONFIG = {
  /* Synchro Drive via Apps Script (compte Google de Nicolas).
     L'URL /exec est publique : la protection vient de la clé de
     couple, saisie une fois sur chaque téléphone, stockée sur le
     téléphone uniquement, jamais dans ce dépôt. Le script la
     vérifie contre ses propriétés (voir Code.gs). */
  SYNC_URL: "https://script.google.com/macros/s/AKfycbzlNn443ebRraoTtOHHKrbat0HrEqpNXmDOtWTQZCR1GgND0Cjop8K03o52wfJs34w/exec",
  SYNC_EVERY_MS: 90000,
  /* Notifications instantanées Firebase Cloud Messaging.
     Projet Firebase « jenn-nico » créé le 2026-12-15 :
     config Web publique ci-dessous
     + clé VAPID publique. Ce sont des valeurs publiques, sans
     danger dans GitHub. Le secret d'envoi (compte de service)
     reste uniquement dans les propriétés du script Apps Script.
     Tant que c'est vide : repli animation plein écran à
     l'ouverture / à la synchronisation. */
  FIREBASE: {
    apiKey: "AIzaSyCcEQQjfwbkk8viOchTOVAVVEQPaV1vUwc",
    authDomain: "jenn-nico.firebaseapp.com",
    projectId: "jenn-nico",
    messagingSenderId: "209937210519",
    appId: "1:209937210519:web:397b8a0ce61bf973575dd2"
  },
  PUSH: {
    VAPID_PUBLIC_KEY: "BAqT_4VnI-x1LlZO0cc9jukgkWjQ9a2gTbsEL2FzL3UbW2HBgB-ou66sFMERfA8ssIftZ6ZkzTDqXDKMqCCn8Fo",
    SW_PATH: "sw.js"
  }
};

var PEOPLE = { nico:{name:"Nicolas", short:"Nico", ini:"N"}, jenn:{name:"Jenn", short:"Jenn", ini:"J"}, both:{name:"À deux", short:"À deux", ini:""} };
var CATEGORIES = ["Fruits & légumes","Frais","Épicerie","Boissons","Bébé","Maison & hygiène","Autre"];
/* Habituels végétariens de Jenn et Nico, en un tap.
   part = « Il manque… / Pense à prendre… », def = « On a fini… » */
var HABITUELS = [
  { group:"Les essentiels de la cuisine", items:[
    { name:"Sel", cat:"Épicerie", icon:"🧂", part:"du sel", def:"le sel" },
    { name:"Poivre", cat:"Épicerie", icon:"🌶️", part:"du poivre", def:"le poivre" },
    { name:"Huile d’olive", cat:"Épicerie", icon:"🫒", part:"de l’huile d’olive", def:"l’huile d’olive" },
    { name:"Pâtes", cat:"Épicerie", icon:"🍝", part:"des pâtes", def:"les pâtes" },
    { name:"Riz", cat:"Épicerie", icon:"🍚", part:"du riz", def:"le riz" },
    { name:"Pain", cat:"Frais", icon:"🥖", part:"du pain", def:"le pain" },
    { name:"Café", cat:"Boissons", icon:"☕", part:"du café", def:"le café" }
  ]},
  { group:"Frais végétarien", items:[
    { name:"Lait végétal", cat:"Frais", icon:"🥛", part:"du lait végétal", def:"le lait végétal" },
    { name:"Œufs", cat:"Frais", icon:"🥚", part:"des œufs", def:"les œufs" },
    { name:"Fromage", cat:"Frais", icon:"🧀", part:"du fromage", def:"le fromage" },
    { name:"Tofu", cat:"Frais", icon:"🍥", part:"du tofu", def:"le tofu" },
    { name:"Yaourts", cat:"Frais", icon:"🍶", part:"des yaourts", def:"les yaourts" },
    { name:"Beurre", cat:"Frais", icon:"🧈", part:"du beurre", def:"le beurre" }
  ]},
  { group:"Fruits, légumes & Cie", items:[
    { name:"Fruits", cat:"Fruits & légumes", icon:"🍎", part:"des fruits", def:"les fruits" },
    { name:"Légumes", cat:"Fruits & légumes", icon:"🥦", part:"des légumes", def:"les légumes" },
    { name:"Légumes secs", cat:"Épicerie", icon:"🫘", part:"des légumes secs", def:"les légumes secs" }
  ]},
  { group:"Pour Alice, Camille & la maison", items:[
    { name:"Produits bébé (Alice)", cat:"Bébé", icon:"👶", part:"des produits pour Alice", def:"les produits pour Alice" },
    { name:"Goûters (Camille)", cat:"Épicerie", icon:"🍪", part:"des goûters pour Camille", def:"les goûters de Camille" },
    { name:"Papier toilette", cat:"Maison & hygiène", icon:"🧻", part:"du papier toilette", def:"le papier toilette" }
  ]}
];
var HABITUELS_FLAT = HABITUELS.reduce(function(acc,g){ return acc.concat(g.items); }, []);
function habituelByName(name){
  return HABITUELS_FLAT.filter(function(h){ return h.name.toLowerCase() === String(name||"").toLowerCase(); })[0] || null;
}
/* Les trois petits mots courses, en un tap */
var GROCERY_MODES = [
  { id:"manque", label:"Il manque…", hint:"on est à court", icon:"🛒" },
  { id:"fini", label:"On a fini…", hint:"le dernier est parti", icon:"✨" },
  { id:"pense", label:"Pense à prendre…", hint:"si tu passes au magasin", icon:"💛" }
];
var groceryMode = "manque";
function groceryPhrase(mode, name){
  var h = habituelByName(name);
  var part = h ? h.part : "du " + String(name||"").toLowerCase();
  var def = h ? h.def : "le " + String(name||"").toLowerCase();
  if(mode === "fini") return "On a fini " + def;
  if(mode === "pense") return "Pense à prendre " + part;
  return "Il manque " + part;
}
var TASK_SUGGEST = ["Sortir les poubelles","Lancer une machine","Vider le lave-vaisselle","Passer l’aspirateur","Arroser les plantes","Faire les lits"];
var NOTE_COLORS = ["rose","peche","menthe","ciel","lavande","blanc"];
var FREQ_LABEL = { once:"Une fois", daily:"Chaque jour", weekly:"Chaque semaine", monthly:"Chaque mois" };


var LOVE_DEFAULTS = ["Je pense à toi","Tu me manques","Câlin","Bisou"];
/* Les 24 petits mots one tap de l’accueil : un tap, et l’autre le
   reçoit en plein écran doux, comme une notification tendre.
   Les 4 favoris (modifiables, synchronisés) restent en premier,
   puis le catalogue complète sans doublon. */
var LOVE_CATALOG = [
  "Je pense à toi","Tu me manques","Je t’aime","Câlin","Bisou",
  "Fier de toi","Courage","Bonne journée","Bonne nuit","Dors bien",
  "J’arrive","Je suis là","Merci","Pardon","Tu es belle","Tu es beau",
  "J’ai envie de toi","Envie d’un café","Envie de rire",
  "Mon canard","Ma canarde","Étoile filante","Rose pour toi","Rien à répondre"
];
var homeLoveExpanded = false;
