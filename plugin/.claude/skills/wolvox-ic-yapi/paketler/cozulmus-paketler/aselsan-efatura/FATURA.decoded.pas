{ PAKET: ASELSAN e-Fatura Scripti - Fatura }
{ FORM: TK_FaturaF   KORUMA=2 KORUMA_KODU=None }
{ LISANS='MjAwMzAwMDAz\r' PCUSER='R01BU1BSRzA5' }
{ Events: BeforePost, OnStart }

============================================================
EVENT=BeforePost  TYPE=AfterScript
------------------------------------------------------------
begin
	if Stok_Q.FindField(StokOzelAlanYerlilikOrani) <> nil then
		FaturaHr_Ds.FieldByName(FaturaHROzelAlanYerlilikOrani).AsInteger := Stok_Q.FieldByName(StokOzelAlanYerlilikOrani).AsInteger;

============================================================
EVENT=OnStart  TYPE=BeforeScript
------------------------------------------------------------
begin
  FaturaHROzelAlanYerlilikOrani := GetParamsValue('FATURAHR_YERLILIK_ORANI', '');
	StokOzelAlanYerlilikOrani 		:= GetParamsValue('STOK_YERLILIK_ORANI', '');
