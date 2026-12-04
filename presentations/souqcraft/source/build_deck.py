"""Generate editable project slides using only Python's standard library.

Convert with LibreOffice to PPTX/PDF. All diagrams remain native slide shapes.
Pass --extended to append team responsibilities and the DevOps section.
"""
import argparse
from pathlib import Path
from html import escape
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED

OUT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('--extended', action='store_true')
EXTENDED = parser.parse_args().extended
TOTAL = 9 if EXTENDED else 5
STEM = 'SouqCraft_Project_and_DevOps' if EXTENDED else 'SouqCraft_Introduction'
BG, NAVY, TEAL, MUTED = '#F8F7F3', '#172D34', '#12766D', '#53676B'
PALE, LINE, WHITE, ORANGE = '#E5EFEB', '#D6E0DB', '#FFFFFF', '#BE6949'
styles, slides = [], []


def style(props, kind='graphic'):
    name = 's' + str(len(styles))
    tag = 'style:graphic-properties' if kind == 'graphic' else 'style:text-properties'
    styles.append(f'<style:style style:name="{name}" style:family="{kind}"><{tag} {props}/></style:style>')
    return name


def rect(x, y, w, h, fill=WHITE, border=None, radius=.16):
    props = f'draw:fill="solid" draw:fill-color="{fill}" draw:stroke="{("solid" if border else "none")}"'
    if border:
        props += f' svg:stroke-color="{border}" svg:stroke-width="0.02cm"'
    sn = style(props)
    return f'<draw:rect draw:style-name="{sn}" svg:x="{x}cm" svg:y="{y}cm" svg:width="{w}cm" svg:height="{h}cm" draw:corner-radius="{radius}cm"/>'


def txt(x, y, w, h, text, size=18, color=NAVY, bold=False, font='Liberation Sans', align='start'):
    gn = style('draw:fill="none" draw:stroke="none" fo:padding="0cm" draw:textarea-vertical-align="top" draw:auto-grow-height="false" draw:auto-grow-width="false"')
    pn = 'p' + str(len(styles))
    styles.append(f'<style:style style:name="{pn}" style:family="paragraph"><style:paragraph-properties fo:margin-top="0cm" fo:margin-bottom="0cm" fo:line-height="115%" fo:text-align="{align}"/><style:text-properties fo:font-family="{font}" fo:font-size="{size}pt" fo:color="{color}" fo:font-weight="{("bold" if bold else "normal")}"/></style:style>')
    ps = ''.join(f'<text:p text:style-name="{pn}">{escape(t)}</text:p>' for t in text.split('\n'))
    return f'<draw:frame draw:style-name="{gn}" svg:x="{x}cm" svg:y="{y}cm" svg:width="{w}cm" svg:height="{h}cm"><draw:text-box>{ps}</draw:text-box></draw:frame>'


def arrow(x1, y1, x2, y2, color=TEAL):
    sn = style(f'draw:stroke="solid" svg:stroke-color="{color}" svg:stroke-width="0.045cm" draw:marker-end="Arrow" draw:marker-end-width="0.22cm"')
    return f'<draw:line draw:style-name="{sn}" svg:x1="{x1}cm" svg:y1="{y1}cm" svg:x2="{x2}cm" svg:y2="{y2}cm"/>'


def base(n, category, title=None, subtitle=None):
    a = [rect(0, 0, 33.867, 19.05, BG, radius=0), rect(1.15, 1.04, .12, .4, TEAL, radius=0),
         txt(1.48, 1.02, 22, .6, 'SOUQCRAFT  /  ' + category.upper(), 11, TEAL, True),
         rect(1.2, 17.98, 31.45, .02, LINE, radius=0),
         txt(1.25, 18.23, 22, .4, '42 CURRICULUM  /  FT_TRANSCENDENCE', 9, MUTED),
         txt(30.5, 18.15, 2, .55, f'{n:02} / {TOTAL:02}', 10, MUTED, align='end')]
    if title:
        a.append(txt(1.25, 2.12, 31.2, 1.8, title, 34, NAVY, True, 'Quicksand'))
    if subtitle:
        a.append(txt(1.28, 4.02, 30.8, 1, subtitle, 16, MUTED))
    return a


def card(a, x, y, w, h, label, heading, body, dark=False):
    a += [rect(x,y,w,h,NAVY if dark else WHITE, None if dark else LINE),
          txt(x+.42,y+.36,w-.84,.6,label,10,'#A9D6C8' if dark else TEAL,True),
          txt(x+.42,y+1.14,w-.84,1.7,heading,19,WHITE if dark else NAVY,True,'Quicksand'),
          txt(x+.42,y+2.65,w-.84,h-2.85,body,15,'#DCE8E3' if dark else MUTED)]


def slide(a, note):
    # Notes are editable presenter notes, not visible slide content.
    ns = txt(1, 1, 22, 12, note, 14)
    slides.append('<draw:page draw:name="Slide%d" draw:style-name="Page" draw:master-page-name="Master">%s<presentation:notes>%s</presentation:notes></draw:page>' % (len(slides)+1, ''.join(a), ns))


# 1 — Introduction, including the project purpose.
a = base(1, 'Project introduction')
a += [txt(1.3, 3.55, 18.6, 2.2, 'SouqCraft', 64, NAVY, True, 'Quicksand'),
      txt(1.4, 6.2, 17.8, 2.4, 'A marketplace connecting\nbuyers and sellers.', 30, NAVY, False, 'Quicksand'),
      txt(1.45, 9.25, 16.9, 1.8, 'Discover products. Build a shop.\nBuy and sell through one web platform.', 19, MUTED),
      rect(1.45, 13.05, 13.6, 1.25, PALE),
      txt(1.85, 13.36, 12.8, .65, 'A collaborative full-stack graduation project', 14, TEAL, True),
      rect(21.1, 3.6, 11.4, 11.6, NAVY, radius=.3),
      txt(21.75, 4.3, 9.8, .6, 'ONE PLATFORM', 12, '#A9D6C8', True)]
for y, num, title, body in [(5.9,'01','Buyers','Discover and purchase'),(8.55,'02','Sellers','Publish and manage sales'),(11.2,'03','Administrators','Oversee the marketplace')]:
    a += [txt(21.8,y,1.2,.7,num,16,'#A9D6C8',True),txt(23.25,y,8,.8,title,22,WHITE,True,'Quicksand'),txt(23.25,y+.95,8,1,body,14,'#DCE8E3')]
slide(a, 'SouqCraft is our ft_transcendence project: a marketplace bringing buyers, sellers, and administrators into a single application. This introduction covers the product, stack, and architecture. The presentation continues with team responsibilities and technical implementation.')

# 2 — One consolidated feature overview.
a=base(2,'Product','One marketplace. Six feature areas.','The main capabilities across the buyer, seller, and administrator journeys.')
features=[('01 / IDENTITY','Accounts & security','Profiles, Google sign-in,\nand two-factor authentication.'),
('02 / DISCOVERY','Product discovery','Product photos, search,\nfilters, sorting, and pagination.'),
('03 / PURCHASE','Shopping & payments','Cart, Stripe checkout,\nand order history.'),
('04 / SELLING','Seller tools','Manage listings, sales,\norder progress, and refunds.'),
('05 / ENGAGEMENT','Live interactions','Shop follows, notifications,\nand real-time updates.'),
('06 / EXPERIENCE','Admin & languages','User and order administration.\nEnglish, French, Arabic + RTL.')]
for i,(label,title,body) in enumerate(features):
    card(a,1.25+(i%3)*10.57,5.65+(i//3)*5.65,10.12,5.12,label,title,body)
slide(a,'These are the six main product areas. Buyers discover and purchase, sellers manage listings and sales, and administrators oversee activity. Real-time events and multilingual layouts connect these journeys. This overview is not a claim that every feature has passed evaluation. Teammates will demonstrate the implemented behavior in their sections.')

# 3 — Stack, with purposes rather than an unstructured list of logos.
a=base(3,'Technology','The stack behind the experience.','Each technology has a defined responsibility in the application.')
stack=[('INTERFACE','Angular + Tailwind','TypeScript application\nTransloco for EN / FR / AR'),
       ('APPLICATION','ASP.NET Core','C# backend\nEntity Framework Core ORM'),
       ('DATA','SQL Server + Redis','Relational application data\nCaching for selected reads'),
       ('INTEGRATIONS','SignalR · Stripe · Google','Live updates, payments,\nand external sign-in'),
       ('DEPLOYMENT','Docker Compose + Nginx','Container orchestration\nStatic assets and HTTPS proxy'),
       ('DELIVERY & SECRETS','GitHub Actions + Infisical','Build and configuration checks\nRuntime secret provisioning')]
for i,(label,title,body) in enumerate(stack):
    card(a,1.25+(i%3)*10.57,5.65+(i//3)*5.65,10.12,5.12,label,title,body,dark=(i==1))
slide(a,'Angular provides the frontend, styled with Tailwind; Transloco supports languages. ASP.NET Core hosts the application, with EF Core and SQL Server for persistence. Redis supports caching, SignalR real-time updates, Stripe payments, and Google sign-in. Docker Compose and Nginx run and expose the application. GitHub Actions validates builds and deployment configuration; Infisical supplies runtime secrets. The current CI is not automatic production deployment.')

# 4 — Layered application architecture.
a=base(4,'Architecture','A layered application.','One ASP.NET Core backend, with clear boundaries between responsibilities.')
a += [rect(1.25,6.0,6.2,7.35,PALE), txt(1.75,6.7,5.2,.7,'FRONTEND',11,TEAL,True),
      txt(1.75,8.05,5.2,1,'Angular',27,NAVY,True,'Quicksand'),txt(1.75,9.65,5.2,2.6,'Pages and forms\nClient state\nAPI + live events',17,MUTED),
      rect(9.0,5.5,16.3,10.3,NAVY,radius=.25),txt(9.6,6.05,15,.65,'ASP.NET CORE  /  ONE BACKEND',12,'#A9D6C8',True)]
for y,name,desc in [(7.35,'API','Endpoints, authentication, request handling'),(9.8,'Core','Domain entities and contracts'),(12.25,'Infrastructure','EF Core persistence, caching, file storage')]:
    a += [rect(9.65,y,15,1.98,'#25434A'),txt(10.1,y+.28,13.9,.65,name,20,WHITE,True,'Quicksand'),txt(10.1,y+1.13,13.9,.65,desc,13,'#DCE8E3')]
a += [arrow(7.55,9.6,8.8,9.6),txt(7.45,8.8,1.6,.5,'API',9,TEAL,True,align='center'),
      rect(27.05,7.4,5.5,2.3,WHITE,LINE),txt(27.35,8.05,4.9,1,'SQL Server',19,NAVY,True,align='center'),
      rect(27.05,11.2,5.5,2.3,WHITE,LINE),txt(27.35,11.87,4.9,1,'Redis',19,NAVY,True,align='center'),
      arrow(25.45,8.55,26.85,8.55),arrow(25.45,12.35,26.85,12.35),
      txt(1.4,15.75,6,1.5,'Browser client',13,MUTED),txt(9.05,16.2,23,.75,'API, Core, and Infrastructure are projects within a layered monolith.',15,TEAL,True)]
slide(a,'This is the application structure rather than the container deployment. The API handles HTTP requests and access checks, Core defines domain entities and contracts, and Infrastructure implements persistence and supporting services. The diagram groups responsibilities; it does not depict every compile-time dependency. These projects form a layered monolith, not independently deployed microservices. SQL Server is the relational store and Redis supports caching.')

# 5 — Deployment and request path, no redundant closing slide.
a=base(5,'Architecture','From browser to running services.','HTTPS at the edge, supporting services inside Docker Compose.')
a += [rect(6.4,5.45,26.2,8.0,PALE,LINE,radius=.2),txt(6.9,5.8,20,.55,'DOCKER COMPOSE',11,TEAL,True)]
def box(x,y,w,h,title,body,dark=False):
    a.extend([rect(x,y,w,h,NAVY if dark else WHITE,None if dark else LINE),txt(x+.35,y+.4,w-.7,.95,title,14 if w < 5 else 21,WHITE if dark else NAVY,True,'Quicksand'),txt(x+.35,y+1.5,w-.7,1.2,body,12,'#DCE8E3' if dark else MUTED)])
box(1.25,7.4,4.6,3.3,'Browser','Angular UI')
box(7.0,7.4,6.2,3.3,'Nginx','Static Angular assets\nAPI reverse proxy',True)
box(15.0,7.4,6.1,3.3,'ASP.NET API','Application logic\nAPI + SignalR',True)
box(23.0,6.75,4.2,2.75,'SQL Server','Database')
box(28.05,6.75,3.95,2.75,'Redis','Cache')
a += [arrow(5.95,8.9,6.8,8.9),txt(5.28,8.0,2.2,.6,'HTTPS',9,TEAL,True,align='center'),arrow(13.35,8.9,14.8,8.9),txt(13.35,8.15,1.4,.5,'HTTP',9,TEAL,True,align='center'),
      arrow(21.25,8.0,22.8,8.0),arrow(21.25,10.15,29.9,10.15),arrow(29.9,10.15,29.9,9.65),
      rect(23,11.05,9,1.5,WHITE,LINE),txt(23.4,11.45,8.2,.7,'Persistent data + image storage',13,NAVY,True),arrow(21.25,11.8,22.8,11.8),
      txt(7.05,11.65,13.7,.6,'External integrations: Stripe payments · Google sign-in',12,MUTED),
      txt(1.3,14.25,31,.6,'SUPPORTING JOBS & PERSISTENCE',11,TEAL,True)]
for i,(title,body) in enumerate([('Build + migrations','Publish assets; prepare schema'),('Secret provisioning','Infisical → mounted runtime files'),('Backup scheduler','SQL backups + health metadata')]):
    x=1.25+i*10.57
    a += [rect(x,15.2,10.12,2.05,WHITE,LINE),txt(x+.35,15.5,9.42,.7,title,17,NAVY,True),txt(x+.35,16.4,9.42,.65,body,12,MUTED)]
slide(a,'The browser connects to Nginx through HTTPS. Nginx serves compiled Angular assets and forwards API and SignalR traffic to the backend over the private proxy network. The API accesses SQL Server, Redis, and persistent upload storage. Stripe and Google are external integrations used by the application. Startup jobs publish frontend assets, fetch secrets, and migrate the database. A scheduled job creates SQL backups and records completion for status reporting. Containers and persistence are summarized here; teammate sections can explain their detailed implementation. The introduction ends here; the extended version continues with team responsibilities and our infrastructure and operations.')

if EXTENDED:
    # 6 — Primary responsibility split, without claiming exclusive authorship.
    a=base(6,'Team organization','How we divided the work.','Five complementary roles across backend, frontend, and operations.')
    rows=[
        ('A','Tech Lead','Backend core + data','Architecture, EF Core, product API, import/export'),
        ('B','Backend developer','Identity + commerce','Accounts, permissions, orders, Stripe, SignalR hub'),
        ('C','Frontend developer','Angular core + live UI','Catalog, search, client state, SignalR client, RTL'),
        ('D','Product Owner','Frontend features','Account forms, profiles, checkout UI, translations'),
        ('E','PM / DevOps','Delivery + operations','Docker, HTTPS, secrets, CI, uploads, backups, health'),
    ]
    for i,(letter,role,track,scope) in enumerate(rows):
        y=5.75+i*1.91
        dark=False
        a += [rect(1.25,y,31.35,1.69,NAVY if dark else WHITE,None if dark else LINE),
              rect(1.62,y+.3,1.04,1.04,TEAL if dark else PALE),
              txt(1.8,y+.43,.7,.65,letter,17,WHITE if dark else TEAL,True),
              txt(3.0,y+.31,7.7,.7,role,17,WHITE if dark else NAVY,True,'Quicksand'),
              txt(11.05,y+.29,8.1,.65,track,15,'#A9D6C8' if dark else TEAL,True),
              txt(11.05,y+.91,20.8,.6,scope,13,'#DCE8E3' if dark else MUTED)]
    a += [txt(1.45,16.2,30.8,.9,'Backend · frontend · infrastructure — complementary responsibilities',17,TEAL,True)]
    slide(a,'The letters A–E follow our team plan and describe primary responsibilities rather than exclusive authorship. The Product Owner also works on frontend features; the PM/DevOps role includes technical implementation. Account features, notifications, real-time behavior, uploads, and integration involve work across roles. The actual database is SQL Server. Only implemented technical areas are listed. No module-point totals or unverified project-management activities are claimed. Teammates can add their confirmed names consistently for all five roles.')

    # 7 — Team deployment and persistence.
    a=base(7,'Deployment','Deployment & persistence.','How we build, start, and store application data.')
    for i,(label,title,body) in enumerate([
        ('BUILD & START','Docker & migrations','Multi-stage container builds.\nStart the stack with make up.\nMigrations before API startup.\nDependency health checks.'),
        ('TRAFFIC','Nginx & networks','HTTPS entry point.\nServe the Angular application.\nProxy API and live traffic.\nInternal service networks.'),
        ('STORAGE','Persistent volumes','SQL Server and Redis data.\nProduct photos and avatars.\nData Protection key ring.\nSeparate SQL backup volume.'),
    ]):
        card(a,1.25+i*10.57,5.8,10.12,7.8,label,title,body,dark=i==0)
    a += [rect(1.25,14.8,31.35,1.5,PALE),txt(1.75,15.15,30.3,.85,'Build images → prepare the database → start the API → expose the application through Nginx',15,TEAL,True)]
    slide(a,'Our deployment uses multi-stage images and Docker Compose. make up prepares configuration and secrets, then starts the stack. SQL Server readiness precedes the EF migration job, and the API waits for successful migrations and required dependencies. Nginx serves Angular assets and forwards API and SignalR traffic. Separate volumes preserve database data, cache data, uploaded images, and the Data Protection XML key ring. SQL backups use a separate external volume. Persistence across container replacement does not protect against host-disk failure. Dependency checks do not by themselves restart unhealthy containers.')

    # 8 — Team security, CI and API support.
    a=base(8,'Security and validation','Security & build checks.','Protect configuration and catch build problems before integration.')
    for i,(label,title,body) in enumerate([
        ('SECRETS & SESSIONS','Infisical & key storage','Fetch runtime secrets.\nMount files where needed.\nPersist Data Protection keys.\nProtect keys with a certificate.'),
        ('CONTINUOUS INTEGRATION','GitHub Actions','Build backend and frontend.\nCheck secret-fetch scripts.\nValidate Compose settings.\nBuild deployment images.'),
        ('API SUPPORT','Limits & documentation','Limit repeated API requests.\nReturn 429 when exceeded.\nDevelopment OpenAPI / Swagger.\nSecret-based admin bootstrap.'),
    ]):
        card(a,1.25+i*10.57,5.8,10.12,7.8,label,title,body,dark=i==1)
    a += [rect(1.25,14.8,31.35,1.5,PALE),txt(1.75,15.15,30.3,.85,'Local configuration + mounted secrets     |     Automated builds and configuration validation',15,TEAL,True)]
    slide(a,'Infisical stores infrastructure and integration secrets. Provisioning scripts validate fetched values and publish runtime files; application containers do not receive the saved Infisical login volume. ASP.NET Data Protection uses a persistent key ring protected by a certificate, separate from HTTPS certificate handling. GitHub Actions builds both applications, checks secret scripts, validates Compose configuration, and builds images. These checks do not start the full stack, verify live migrations, or deploy to production. API support includes application and Nginx request limiting, development-only OpenAPI/Swagger, and secret-based creation of the initial admin. These are team capabilities with shared subsequent maintenance; no individual authorship is claimed.')

    # 9 — Team file handling, recovery and health.
    a=base(9,'Features and operations','Uploads, backups & health.','Store user images, recover the database, and inspect service readiness.')
    for i,(label,title,body) in enumerate([
        ('FILE MANAGEMENT','Photos & avatars','Validate type, size, and signature.\nCheck ownership for changes.\nStore files with SQL metadata.\nReplace and delete images.'),
        ('DATABASE RECOVERY','Backups & restore','Schedule SQL Server backups.\nApply retention and checksums.\nRestore from a saved backup.\nArchive SQL + recovery settings.'),
        ('BACKEND HEALTH','Service status','Check SQL Server and Redis.\nExpose /health readiness.\nReturn /health/status JSON.\nTrack successful backup age.'),
    ]):
        card(a,1.25+i*10.57,5.8,10.12,7.9,label,title,body,dark=i==2)
    a += [rect(1.25,14.9,31.35,1.5,PALE),txt(1.75,15.25,30.3,.85,'Persistent file storage     |     Documented restore commands     |     Dependency and backup checks',15,TEAL,True)]
    slide(a,'Product photos and avatars use shared image storage. The backend checks declared and streamed size, allowed signature bytes, and MIME consistency. Owners control changes, files are publicly readable, and SQL stores metadata and relationships. Signature checks do not fully decode images. Disk and SQL do not share an atomic transaction. Native SQL backups are scheduled with retention and checksums, alongside manual restore commands and recovery documentation. The disaster archive includes a database backup, configuration, local secrets, and source revision; it does not include uploaded bytes or the Data Protection XML key ring. Off-host copying is manual. Backend health checks report SQL Server and Redis readiness; the JSON report additionally checks successful backup age. A recent completion timestamp does not prove restorability. The frontend status page is pending and is not presented as implemented. There are no claims of chat, coupons, recovery codes, or unsupported PM activities. Other teammates can append their feature sections after these shared project slides.')

ns='xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:presentation="urn:oasis:names:tc:opendocument:xmlns:presentation:1.0"'
content=f'''<?xml version="1.0" encoding="UTF-8"?><office:document-content {ns} office:version="1.2"><office:automatic-styles>{''.join(styles)}<style:style style:name="Page" style:family="drawing-page"><style:drawing-page-properties draw:fill="solid" draw:fill-color="{BG}" presentation:background-visible="true"/></style:style></office:automatic-styles><office:body><office:presentation>{''.join(slides)}</office:presentation></office:body></office:document-content>'''
sty=f'''<?xml version="1.0" encoding="UTF-8"?><office:document-styles {ns} office:version="1.2"><office:styles><draw:marker draw:name="Arrow" svg:viewBox="0 0 20 30" svg:d="m10 0-10 30h20z"/></office:styles><office:automatic-styles><style:page-layout style:name="Layout"><style:page-layout-properties fo:page-width="33.867cm" fo:page-height="19.05cm" style:print-orientation="landscape"/></style:page-layout></office:automatic-styles><office:master-styles><style:master-page style:name="Master" style:page-layout-name="Layout"/></office:master-styles></office:document-styles>'''
manifest='''<?xml version="1.0"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.presentation"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="styles.xml" manifest:media-type="text/xml"/></manifest:manifest>'''
with ZipFile(OUT/f'{STEM}.odp','w',ZIP_DEFLATED) as z:
    z.writestr('mimetype','application/vnd.oasis.opendocument.presentation',compress_type=ZIP_STORED)
    z.writestr('content.xml',content)
    z.writestr('styles.xml',sty)
    z.writestr('META-INF/manifest.xml',manifest)
print(OUT/f'{STEM}.odp')
