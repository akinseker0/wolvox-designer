<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<xsl:stylesheet xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:schold="http://www.ascc.net/xml/schematron"
                xmlns:iso="http://purl.oclc.org/dsdl/schematron"
                xmlns:xhtml="http://www.w3.org/1999/xhtml"
                xmlns:xs="http://www.w3.org/2001/XMLSchema"
                xmlns:earsiv="http://earsiv.efatura.gov.tr"
                version="1.0"><!--Implementers: please note that overriding process-prolog or process-root is 
    the preferred method for meta-stylesheets to use where possible. -->
   <xsl:param name="archiveDirParameter"/>
   <xsl:param name="archiveNameParameter"/>
   <xsl:param name="fileNameParameter"/>
   <xsl:param name="fileDirParameter"/>
   <xsl:variable name="document-uri">
      <xsl:value-of select="document-uri(/)"/>
   </xsl:variable>


   <xsl:template match="*" mode="schematron-select-full-path">
      <xsl:apply-templates select="." mode="schematron-get-full-path"/>
   </xsl:template>


   <xsl:template match="*" mode="schematron-get-full-path">
      <xsl:apply-templates select="parent::*" mode="schematron-get-full-path"/>
      <xsl:text>/</xsl:text>
      <xsl:choose>
         <xsl:when test="namespace-uri()=''">
            <xsl:value-of select="name()"/>
            <xsl:variable name="p_1"
                          select="1+    count(preceding-sibling::*[name()=name(current())])"/>
            <xsl:if test="$p_1&gt;1 or following-sibling::*[name()=name(current())]">[<xsl:value-of select="$p_1"/>]</xsl:if>
         </xsl:when>
         <xsl:otherwise>
            <xsl:text>*[local-name()='</xsl:text>
            <xsl:value-of select="local-name()"/>
            <xsl:text>']</xsl:text>
            <xsl:variable name="p_2"
                          select="1+   count(preceding-sibling::*[local-name()=local-name(current())])"/>
            <xsl:if test="$p_2&gt;1 or following-sibling::*[local-name()=local-name(current())]">[<xsl:value-of select="$p_2"/>]</xsl:if>
         </xsl:otherwise>
      </xsl:choose>
   </xsl:template>
   <xsl:template match="@*" mode="schematron-get-full-path">
      <xsl:text>/</xsl:text>
      <xsl:choose>
         <xsl:when test="namespace-uri()=''">@<xsl:value-of select="name()"/>
         </xsl:when>
         <xsl:otherwise>
            <xsl:text>@*[local-name()='</xsl:text>
            <xsl:value-of select="local-name()"/>
            <xsl:text>' and namespace-uri()='</xsl:text>
            <xsl:value-of select="namespace-uri()"/>
            <xsl:text>']</xsl:text>
         </xsl:otherwise>
      </xsl:choose>
   </xsl:template>

   <xsl:template match="node() | @*" mode="schematron-get-full-path-2">
      <xsl:for-each select="ancestor-or-self::*">
         <xsl:text>/</xsl:text>
         <xsl:value-of select="name(.)"/>
         <xsl:if test="preceding-sibling::*[name(.)=name(current())]">
            <xsl:text>[</xsl:text>
            <xsl:value-of select="count(preceding-sibling::*[name(.)=name(current())])+1"/>
            <xsl:text>]</xsl:text>
         </xsl:if>
      </xsl:for-each>
      <xsl:if test="not(self::*)">
         <xsl:text/>/@<xsl:value-of select="name(.)"/>
      </xsl:if>
   </xsl:template>

   <xsl:template match="node() | @*" mode="schematron-get-full-path-3">
      <xsl:for-each select="ancestor-or-self::*">
         <xsl:text>/</xsl:text>
         <xsl:value-of select="name(.)"/>
         <xsl:if test="parent::*">
            <xsl:text>[</xsl:text>
            <xsl:value-of select="count(preceding-sibling::*[name(.)=name(current())])+1"/>
            <xsl:text>]</xsl:text>
         </xsl:if>
      </xsl:for-each>
      <xsl:if test="not(self::*)">
         <xsl:text/>/@<xsl:value-of select="name(.)"/>
      </xsl:if>
   </xsl:template>


   <xsl:template match="/" mode="generate-id-from-path"/>
   <xsl:template match="text()" mode="generate-id-from-path">
      <xsl:apply-templates select="parent::*" mode="generate-id-from-path"/>
      <xsl:value-of select="concat('.text-', 1+count(preceding-sibling::text()), '-')"/>
   </xsl:template>
   <xsl:template match="comment()" mode="generate-id-from-path">
      <xsl:apply-templates select="parent::*" mode="generate-id-from-path"/>
      <xsl:value-of select="concat('.comment-', 1+count(preceding-sibling::comment()), '-')"/>
   </xsl:template>
   <xsl:template match="processing-instruction()" mode="generate-id-from-path">
      <xsl:apply-templates select="parent::*" mode="generate-id-from-path"/>
      <xsl:value-of select="concat('.processing-instruction-', 1+count(preceding-sibling::processing-instruction()), '-')"/>
   </xsl:template>
   <xsl:template match="@*" mode="generate-id-from-path">
      <xsl:apply-templates select="parent::*" mode="generate-id-from-path"/>
      <xsl:value-of select="concat('.@', name())"/>
   </xsl:template>
   <xsl:template match="*" mode="generate-id-from-path" priority="-0.5">
      <xsl:apply-templates select="parent::*" mode="generate-id-from-path"/>
      <xsl:text>.</xsl:text>
      <xsl:value-of select="concat('.',name(),'-',1+count(preceding-sibling::*[name()=name(current())]),'-')"/>
   </xsl:template>


   <xsl:template match="/" mode="generate-id-2">U</xsl:template>
   <xsl:template match="*" mode="generate-id-2" priority="2">
      <xsl:text>U</xsl:text>
      <xsl:number level="multiple" count="*"/>
   </xsl:template>
   <xsl:template match="node()" mode="generate-id-2">
      <xsl:text>U.</xsl:text>
      <xsl:number level="multiple" count="*"/>
      <xsl:text>n</xsl:text>
      <xsl:number count="node()"/>
   </xsl:template>
   <xsl:template match="@*" mode="generate-id-2">
      <xsl:text>U.</xsl:text>
      <xsl:number level="multiple" count="*"/>
      <xsl:text>_</xsl:text>
      <xsl:value-of select="string-length(local-name(.))"/>
      <xsl:text>_</xsl:text>
      <xsl:value-of select="translate(name(),':','.')"/>
   </xsl:template>

   <xsl:template match="text()" priority="-1"/>


   <xsl:template match="/">
      <xsl:apply-templates select="/" mode="M1"/>
   </xsl:template>


   <xsl:template match="earsiv:eArsivRaporu" priority="1001" mode="M1">


      <xsl:choose>
         <xsl:when test="earsiv:fatura or earsiv:faturaIptal or earsiv:faturaItiraz or earsiv:mustahsilMakbuz or earsiv:mustahsilMakbuzIptal or earsiv:serbestMeslekMakbuz or earsiv:serbestMeslekMakbuzIptal or earsiv:serbestMeslekMakbuzItiraz or earsiv:mRapor or earsiv:ymRapor  "/>
         <xsl:otherwise>
            Dokümanda fatura , faturaIptal , faturaItiraz , mustahsilMakbuz , mustahsilMakbuzIptal , serbestMeslekMakbuz , serbestMeslekMakbuzIptal , serbestMeslekMakbuzItiraz , ymRapor ya da mRapor bulunmalıdır.
			<xsl:value-of select="string('&#xA;')"/>
         </xsl:otherwise>
      </xsl:choose>
      <xsl:apply-templates select="*|comment()|processing-instruction()" mode="M1"/>
   </xsl:template>

   <xsl:template match="earsiv:eArsivRaporu/earsiv:fatura/earsiv:internetSatisBilgi"
                 priority="1000"
                 mode="M1">


      <xsl:choose>
         <xsl:when test="earsiv:odemeSekli = 'KAPIDAODEME' or starts-with(earsiv:odemeSekli,'DIGER') or earsiv:odemeTarihi"/>
         <xsl:otherwise>
				İnternet satışlarında ödeme şekli KAPIDAODEME ya da DIGER - " " değilse, ödeme tarihi zorunludur.
			<xsl:value-of select="string('&#xA;')"/>
         </xsl:otherwise>
      </xsl:choose>
      <xsl:apply-templates select="*|comment()|processing-instruction()" mode="M1"/>
   </xsl:template>
   

   <xsl:template match="earsiv:eArsivRaporu/earsiv:fatura"
      priority="999"
      mode="M1">
      

      <xsl:choose>
         <xsl:when test="not(earsiv:ytbBilgileri) and (earsiv:faturaTip = 'YTBSATIS' or earsiv:faturaTip = 'YTBISTISNA' or earsiv:faturaTip = 'YTBIADE' or earsiv:faturaTip = 'YTBTEVKIFAT' or earsiv:faturaTip = 'YTBTEVKIFATIADE')">
            Fatura tipi YTBSATIS, YTBISTISNA, YTBIADE, YTBTEVKIFAT ya da YTBTEVKIFATIADE olduğunda 'ytbBilgileri' alanının bulunması zorunludur.
            <xsl:value-of select="string('&#xA;')"/>
         </xsl:when>
      </xsl:choose>
      
      <!--ASSERT : faturaAltTip, plaka, tmcSeriNo birlikte ve dolu olmalı -->
      <xsl:choose>
         <xsl:when test="(earsiv:faturaAltTip or earsiv:plaka or earsiv:tmcSeriNo) and not(normalize-space(earsiv:faturaAltTip) != '' and normalize-space(earsiv:plaka) != '' and normalize-space(earsiv:tmcSeriNo) != '')">
            'faturaAltTip', 'plaka' ve 'tmcSeriNo' alanlarından biri bulunduğunda üçünün de bulunması ve dolu olması zorunludur.
            <xsl:value-of select="string('&#xA;')"/>
         </xsl:when>
      </xsl:choose>
      
      <!--ASSERT : plaka formatı, il kodu (01-81) + harf + rakam -->
      <xsl:choose>
         <xsl:when test="normalize-space(earsiv:plaka) != '' and (contains(earsiv:plaka, '|') or not(contains('|00A00|00A000|00A0000|00A00000|00AA00|00AA000|00AA0000|00AA00000|00AAA00|00AAA000|00AAA0000|00AAA00000|', concat('|', translate(earsiv:plaka, '123456789BCDEFGHIJKLMNOPQRSTUVWXYZ', '000000000AAAAAAAAAAAAAAAAAAAAAAAAA'), '|'))) or substring(earsiv:plaka, 1, 2) = '00' or substring(earsiv:plaka, 1, 2) &gt; 81)">
            'plaka' alanı il kodu, harf ve rakam sırasıyla, birleşik ve büyük harfle yazılmalıdır (Örnek: 06ABC123).
            <xsl:value-of select="string('&#xA;')"/>
         </xsl:when>
      </xsl:choose>
      
      <!--ASSERT : tmcSeriNo uzunluğu -->
      <xsl:choose>
         <xsl:when test="normalize-space(earsiv:tmcSeriNo) != '' and string-length(earsiv:tmcSeriNo) &gt; 12">
            'tmcSeriNo' alanı en fazla 12 karakter olmalıdır.
            <xsl:value-of select="string('&#xA;')"/>
         </xsl:when>
      </xsl:choose>
      <xsl:apply-templates select="*|comment()|processing-instruction()" mode="M1"/>
   </xsl:template>
   
   
   <!--RULE -->
   <xsl:template match="earsiv:eArsivRaporu/earsiv:mustahsilMakbuz"
      priority="998"
      mode="M1">
      
      <!--ASSERT -->
      <xsl:choose>
         <xsl:when test="(earsiv:mustahsilBilgileri/earsiv:gercekKisi/earsiv:bilgiDetay and not(earsiv:operatorUygulamaBilgi)) or (not(earsiv:mustahsilBilgileri/earsiv:gercekKisi/earsiv:bilgiDetay) and earsiv:operatorUygulamaBilgi)">
            Müstahsil makbuzu içerisinde 'bilgiDetay' ve 'operatorUygulamaBilgi' alanlarından biri bulunduğunda diğeri de bulunmak zorundadır.
            <xsl:value-of select="string('&#xA;')"/>
         </xsl:when>
      </xsl:choose>
      <xsl:apply-templates select="*|comment()|processing-instruction()" mode="M1"/>
   </xsl:template>
   
   
   <xsl:template match="text()" priority="-1" mode="M1"/>
   <xsl:template match="@*|node()" priority="-2" mode="M1">
      <xsl:apply-templates select="*|comment()|processing-instruction()" mode="M1"/>
   </xsl:template>
</xsl:stylesheet>
