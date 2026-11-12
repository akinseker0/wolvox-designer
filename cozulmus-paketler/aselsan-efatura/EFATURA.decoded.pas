{ PAKET: ASELSAN e-Fatura Scripti }
{ FORM: AsUBLFATURA   KORUMA=2 KORUMA_KODU=None }
{ LISANS='MjAwMzAwMDAz\r' PCUSER='R01BU1BSRzA5' }
{ Events: OnAddSection, OnAfterXML, OnAddValue, OnStart }

============================================================
EVENT=OnAddSection  TYPE=BeforeScript
------------------------------------------------------------
var
	Kobi 					: string;
	KobiTarihi 		: TDateTime;
	Eydep 				: string;
	EydepTarihi 	: TDateTime;	
	YerlilikOrani	: string;
begin	
//	if FaturaQ.FieldByName('VERGI_NO').AsString <> '0860042250' then
//		Exit;

	isInvoiceLine := ASectionName = 'InvoiceLine';
	
  if Not(isAddReferences) then
  begin
	  Kobi 					:= FaturaQ.FieldByName(FaturaOzelAlanKobi).AsString;
		KobiTarihi 		:= FaturaQ.FieldByName(FaturaOzelAlanKobiTarihi).AsDateTime;
		Eydep 				:= FaturaQ.FieldByName(FaturaOzelAlanEydep).AsString;
		EydepTarihi 	:= FaturaQ.FieldByName(FaturaOzelAlanEydepTarihi).AsDateTime;
		
	  if (Trim(Kobi) <> '') then
			AddReferences2('KOBI_BILGISI',Kobi,'Kobi Bilgisi','','KOBI_BILGISI',KobiTarihi);
	  if (Trim(Eydep) <> '') then
			AddReferences2('EYDEP_BILGISI',Eydep,'EYDEP Bilgisi','','EYDEP_BILGISI',EydepTarihi);
			
		isAddReferences := True;
	end;
	
	YerlilikOrani := '0';
	if Not(ABefore) And (AStart) then
	begin
	  if (SectionExists(['InvoiceLine', 'Item'])) then
		begin
			if SiraNo > 0 then
				if FaturaHrQ.Locate('SIRA_NO', SiraNo, []) then		
					YerlilikOrani := FaturaHrQ.FieldByName(FaturaHROzelAlanYerlilikOrani).AsString;

			AddSection('AdditionalItemIdentification',True);
				AddValue('ID', '%' + YerlilikOrani, [], [], '');
			AddSection('AdditionalItemIdentification',False);
		end;
	end;

============================================================
EVENT=OnAfterXML  TYPE=BeforeScript
------------------------------------------------------------
begin
	isAddReferences := False;
	isInvoiceLine		:= False;
	SiraNo 				  := 0;

============================================================
EVENT=OnAddValue  TYPE=AfterScript
------------------------------------------------------------
begin
	if isInvoiceLine And ABefore And (aNode = 'ID') then
		SiraNo := StrToInt(aValue);

============================================================
EVENT=OnStart  TYPE=BeforeScript
------------------------------------------------------------
begin
  FaturaOzelAlanKobi 						:= GetParamsValue('KOBI', '');
	FaturaOzelAlanKobiTarihi 			:= GetParamsValue('KOBI_TARIHI', '');
	FaturaOzelAlanEydep 					:= GetParamsValue('EYDEP', '');
	FaturaOzelAlanEydepTarihi 		:= GetParamsValue('EYDEP_TARIHI', '');
	FaturaHROzelAlanYerlilikOrani := GetParamsValue('YERLILIK_ORANI', '');
	isAddReferences 							:= False;
	isInvoiceLine 								:= False;
	SiraNo 												:= 0;
