<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
                xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
                xmlns:sitemap="http://www.sitemaps.org/schemas/sitemap/0.9"
                xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
                xmlns:xhtml="http://www.w3.org/1999/xhtml"
                exclude-result-prefixes="sitemap image xhtml">
    <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
    <xsl:strip-space elements="*"/>

    <xsl:template name="format-date">
        <xsl:param name="value"/>
        <xsl:variable name="trimmed" select="normalize-space($value)"/>
        <xsl:choose>
            <xsl:when test="string-length($trimmed) &gt;= 10">
                <xsl:variable name="year" select="substring($trimmed, 1, 4)"/>
                <xsl:variable name="monthNum" select="substring($trimmed, 6, 2)"/>
                <xsl:variable name="dayNum" select="number(substring($trimmed, 9, 2))"/>
                <xsl:variable name="monthName">
                    <xsl:choose>
                        <xsl:when test="$monthNum = '01'">January</xsl:when>
                        <xsl:when test="$monthNum = '02'">February</xsl:when>
                        <xsl:when test="$monthNum = '03'">March</xsl:when>
                        <xsl:when test="$monthNum = '04'">April</xsl:when>
                        <xsl:when test="$monthNum = '05'">May</xsl:when>
                        <xsl:when test="$monthNum = '06'">June</xsl:when>
                        <xsl:when test="$monthNum = '07'">July</xsl:when>
                        <xsl:when test="$monthNum = '08'">August</xsl:when>
                        <xsl:when test="$monthNum = '09'">September</xsl:when>
                        <xsl:when test="$monthNum = '10'">October</xsl:when>
                        <xsl:when test="$monthNum = '11'">November</xsl:when>
                        <xsl:when test="$monthNum = '12'">December</xsl:when>
                        <xsl:otherwise><xsl:value-of select="$monthNum"/></xsl:otherwise>
                    </xsl:choose>
                </xsl:variable>
                <span class="date-day">
                    <xsl:value-of select="$monthName"/>
                    <xsl:text> </xsl:text>
                    <xsl:value-of select="$dayNum"/>
                    <xsl:text>, </xsl:text>
                    <xsl:value-of select="$year"/>
                </span>
                <xsl:if test="string-length($trimmed) &gt;= 16 and substring($trimmed, 11, 1) = 'T'">
                    <span class="date-time">
                        <xsl:value-of select="substring($trimmed, 12, 5)"/>
                        <xsl:text> UTC</xsl:text>
                    </span>
                </xsl:if>
            </xsl:when>
            <xsl:when test="$trimmed != ''">
                <span class="date-day"><xsl:value-of select="$trimmed"/></span>
            </xsl:when>
            <xsl:otherwise>
                <span class="date-empty">&#8212;</span>
            </xsl:otherwise>
        </xsl:choose>
    </xsl:template>

    <xsl:template match="/">
        <html lang="en">
        <head>
            <meta charset="utf-8"/>
            <meta name="viewport" content="width=device-width, initial-scale=1"/>
            <title>
                <xsl:choose>
                    <xsl:when test="/sitemap:sitemapindex">Sitemap - Sun Pyramids Tours</xsl:when>
                    <xsl:otherwise>URL Sitemap - Sun Pyramids Tours</xsl:otherwise>
                </xsl:choose>
            </title>
            <style>
                :root {
                    --primary: #163a96;
                    --primary-hover: #0f2a70;
                    --accent: #f7951d;
                    --dark-banner: #0f141b;
                    --dark-ink: #f2f4f7;
                    --dark-muted: #d8dee9;
                    --surface: #ffffff;
                    --surface-alt: #f7f8fb;
                    --row-hover: #eef3fc;
                    --ink: #1d1f1f;
                    --muted: #626971;
                    --border: #eef0f4;
                    --container: 1120px;
                }

                * { box-sizing: border-box; }

                html {
                    -webkit-font-smoothing: antialiased;
                    -moz-osx-font-smoothing: grayscale;
                    text-rendering: optimizeLegibility;
                }

                body {
                    margin: 0;
                    background: var(--surface);
                    color: var(--ink);
                    font-family: "Trip Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                    line-height: 1.5;
                }

                .container {
                    width: min(var(--container), 100%);
                    margin: 0 auto;
                }

                .banner {
                    background: var(--dark-banner);
                    border-top: 3px solid var(--accent);
                    color: var(--dark-ink);
                    padding: 36px 24px 34px;
                }

                .banner-head {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    margin-bottom: 14px;
                    flex-wrap: wrap;
                }

                .logo-wrap {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    padding: 5px 10px;
                    border-radius: 8px;
                    background: rgba(255, 255, 255, 0.96);
                    flex: 0 0 auto;
                }

                .brand-logo {
                    display: block;
                    height: 30px;
                    width: auto;
                    object-fit: contain;
                }

                .banner h1 {
                    margin: 0;
                    font-size: 24px;
                    font-weight: 700;
                    line-height: 1.2;
                    color: #ffffff;
                    letter-spacing: -0.01em;
                }

                .banner p {
                    margin: 0 0 10px;
                    font-size: 13.5px;
                    line-height: 1.65;
                    color: var(--dark-muted);
                }

                .banner p:last-child {
                    margin-bottom: 0;
                }

                .banner a {
                    color: #ffffff;
                    text-decoration: underline;
                    text-underline-offset: 2px;
                    font-weight: 500;
                }

                .banner a:hover {
                    color: var(--accent);
                }

                .main {
                    background: var(--surface);
                    padding: 32px 24px 64px;
                }

                .section-head {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 12px;
                    flex-wrap: wrap;
                    margin-bottom: 18px;
                }

                .section-head h2 {
                    margin: 0;
                    font-size: 16px;
                    font-weight: 700;
                    color: var(--ink);
                }

                .back-link {
                    color: var(--primary);
                    font-size: 13.5px;
                    font-weight: 600;
                    text-decoration: underline;
                    text-underline-offset: 2px;
                }

                .back-link:hover {
                    color: var(--primary-hover);
                }

                .table-wrap {
                    width: 100%;
                    overflow-x: auto;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                thead th {
                    background: var(--surface);
                    color: var(--ink);
                    font-size: 14px;
                    font-weight: 700;
                    text-align: left;
                    padding: 12px 16px 14px;
                    white-space: nowrap;
                }

                tbody td {
                    padding: 15px 16px;
                    font-size: 13.5px;
                    color: var(--ink);
                    vertical-align: middle;
                    border-bottom: 1px solid var(--border);
                }

                tbody tr:nth-child(odd) td {
                    background: var(--surface-alt);
                }

                tbody tr:nth-child(even) td {
                    background: var(--surface);
                }

                tbody tr:hover td {
                    background: var(--row-hover);
                }

                .col-url {
                    min-width: 340px;
                }

                .col-num {
                    width: 120px;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }

                .col-date {
                    width: 190px;
                    white-space: nowrap;
                }

                .url-link {
                    color: var(--primary);
                    text-decoration: underline;
                    text-underline-offset: 2px;
                    word-break: break-word;
                }

                .url-link:hover {
                    color: var(--primary-hover);
                }

                .date-day {
                    display: block;
                    color: var(--ink);
                    font-size: 13px;
                    line-height: 1.45;
                    white-space: nowrap;
                }

                .date-time {
                    display: block;
                    color: var(--muted);
                    font-size: 12px;
                    line-height: 1.4;
                    white-space: nowrap;
                    font-variant-numeric: tabular-nums;
                }

                .date-empty {
                    color: var(--muted);
                }

                @media (max-width: 720px) {
                    .banner {
                        padding: 26px 16px 24px;
                    }

                    .main {
                        padding: 24px 16px 48px;
                    }

                    .banner h1 {
                        font-size: 21px;
                    }

                    thead th,
                    tbody td {
                        padding: 12px 10px;
                        font-size: 13px;
                    }

                    .col-url {
                        min-width: 240px;
                    }

                    .col-num {
                        width: auto;
                    }

                    .col-date {
                        width: auto;
                    }
                }
            </style>
        </head>
        <body>
            <header class="banner">
                <div class="container">
                    <div class="banner-head">
                        <span class="logo-wrap">
                            <img class="brand-logo" src="/images/logo.webp" alt="Sun Pyramids Tours"/>
                        </span>
                        <h1>
                            <xsl:choose>
                                <xsl:when test="/sitemap:sitemapindex">Sitemap</xsl:when>
                                <xsl:otherwise>URL Sitemap</xsl:otherwise>
                            </xsl:choose>
                        </h1>
                    </div>
                    <p>
                        Generated by <a href="/">Sun Pyramids Tours</a>, this is an XML Sitemap, meant to be consumed by search engines like Google or Bing.
                    </p>
                    <p>
                        You can find more information about XML Sitemaps at <a href="https://www.sitemaps.org/" target="_blank" rel="noopener noreferrer">sitemaps.org</a>.
                    </p>
                    <p>
                        <xsl:choose>
                            <xsl:when test="/sitemap:sitemapindex">
                                This sitemap index contains <xsl:value-of select="count(/sitemap:sitemapindex/sitemap:sitemap)"/> sitemaps.
                            </xsl:when>
                            <xsl:otherwise>
                                This XML Sitemap contains <xsl:value-of select="count(/sitemap:urlset/sitemap:url)"/> URLs.
                            </xsl:otherwise>
                        </xsl:choose>
                    </p>
                </div>
            </header>

            <main class="main">
                <div class="container">
                    <div class="section-head">
                        <h2>
                            <xsl:choose>
                                <xsl:when test="/sitemap:sitemapindex">Sitemap Index</xsl:when>
                                <xsl:otherwise>URL Sitemap</xsl:otherwise>
                            </xsl:choose>
                        </h2>
                        <xsl:if test="not(/sitemap:sitemapindex)">
                            <a class="back-link" href="/sitemap.xml">&#8592; Sitemap Index</a>
                        </xsl:if>
                    </div>

                    <div class="table-wrap">
                        <xsl:choose>
                            <xsl:when test="/sitemap:sitemapindex">
                                <table>
                                    <thead>
                                        <tr>
                                            <th class="col-url">URL</th>
                                            <th class="col-date">Last Updated</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <xsl:for-each select="/sitemap:sitemapindex/sitemap:sitemap">
                                            <tr>
                                                <td class="col-url">
                                                    <a class="url-link" href="{sitemap:loc}">
                                                        <xsl:value-of select="sitemap:loc"/>
                                                    </a>
                                                </td>
                                                <td class="col-date">
                                                    <xsl:call-template name="format-date">
                                                        <xsl:with-param name="value" select="sitemap:lastmod"/>
                                                    </xsl:call-template>
                                                </td>
                                            </tr>
                                        </xsl:for-each>
                                    </tbody>
                                </table>
                            </xsl:when>
                            <xsl:otherwise>
                                <table>
                                    <thead>
                                        <tr>
                                            <th class="col-url">URL</th>
                                            <th class="col-num">Images</th>
                                            <th class="col-num">Alternates</th>
                                            <th class="col-date">Last Updated</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <xsl:for-each select="/sitemap:urlset/sitemap:url">
                                            <tr>
                                                <td class="col-url">
                                                    <a class="url-link" href="{sitemap:loc}">
                                                        <xsl:value-of select="sitemap:loc"/>
                                                    </a>
                                                </td>
                                                <td class="col-num">
                                                    <xsl:value-of select="count(image:image)"/>
                                                </td>
                                                <td class="col-num">
                                                    <xsl:value-of select="count(xhtml:link)"/>
                                                </td>
                                                <td class="col-date">
                                                    <xsl:call-template name="format-date">
                                                        <xsl:with-param name="value" select="sitemap:lastmod"/>
                                                    </xsl:call-template>
                                                </td>
                                            </tr>
                                        </xsl:for-each>
                                    </tbody>
                                </table>
                            </xsl:otherwise>
                        </xsl:choose>
                    </div>
                </div>
            </main>
        </body>
        </html>
    </xsl:template>
</xsl:stylesheet>
