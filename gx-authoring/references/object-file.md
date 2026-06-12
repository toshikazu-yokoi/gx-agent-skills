<!-- GENERATED from catalog/objects/file.yaml by pipeline/generate.mjs — DO NOT EDIT. Edit the catalog and run `npm run build`. -->
---
name: object-file
description: Stores external resources (JSON, XML, TXT, etc.) within the Knowledge Base
---

# DEFINITION
A `File` object stores external resources within the Knowledge Base for information exchange
or deployment packaging.

Content is UTF-8 encoded (plain, JSON, XML, INI, etc.) or Base64 encoded. Only text formats
may be authored; binary files are read-only and their content is never output. The object
name must include the file extension in lowercase.

File objects are stored only in module-level `#files/` category directories; they can never
be placed under folders. The `<content>` block may be omitted when a sibling file named
exactly `<name>` exists holding the raw content.

Use when:
- Storing external text resources (JSON, XML, INI, TXT, scripts, source snippets) inside the Knowledge Base
- Exchanging information with external systems through packaged resource files
- Including resource files in deployment packaging

# SYNTAX
~~~
File <name>
{
	<content>

	#Properties
		<properties>
	#End

	#Documentation
		<documentation>
	#End
}
~~~

Where:
- `<name>`: Object name using alphanumeric or underscore, starting with letter; must include the file extension in lowercase
- `<content>`: File object content in UTF-8 encoding (plain, JSON, XML, INI, etc) or Base64 encoded; omit when a sibling file with the `<name>` filename exists
- `<properties>`: Optional object properties in TOML syntax
- `<documentation>`: Optional object documentation; exported to the external `.doc.md` artifact, never inline in `.gx`

Sections:
| Section | Required |
|---|---|
| `#Properties` | yes |
| `#Documentation` | no |

# OUTPUT
Resolve paths and artifacts per [output](./output.md) with:
- Category directory: `#files/`
- Files:
  - `#files/<name>.gx`
  - `#files/<name>.doc.md (only when documentation exists)`

# CONSTRAINTS
Object-specific:
- `CON-FIL-001` Name must include the file extension in lowercase
- `CON-FIL-002` Text files only (.txt, .json, .xml, .ini, .bat, .sh, .cs, .java, etc.)
- `CON-FIL-003` Binary files (.mp3, .wav, .ttf, .otf, .dll, .exe, etc.) are read-only; never output binary content
- `CON-FIL-004` Avoid leading or trailing tabs/whitespace unless required by the format
- `CON-FIL-005` Use UTF-8 encoding
- `CON-FIL-006` Store File objects only in module #files/ directories
- `CON-FIL-007` Files cannot be specified under folders, only modules
- `CON-FIL-008` Omit <content> when a sibling file with the <name> filename exists

All rules in [global-constraints](./global-constraints.md) apply in full.

# BEST PRACTICES
- Set the Description property to document the resource purpose

# REQUIRES
Load these language modules together with this reference:
- `lang-markdown` (module reference pending Phase B)

# EXAMPLES
## Example 1: JSON configuration file
Application settings stored as a JSON File object in the Root Module (`EX-FIL-001` — engine validation pending)
`src/#files/AppSettingsFile.json.gx`:
~~~
File AppSettingsFile.json
{
	{
		"baseUrl": "https://api.example.com/v1/",
		"timeout": 30,
		"retries": 3,
		"logging": {
			"enabled": true,
			"level": "info"
		}
	}

	#Properties
		Description = "Application settings file"
	#End
}
~~~

## Example 2: INI configuration file
Application configuration stored as an INI File object (`EX-FIL-002` — engine validation pending)
`src/#files/AppConfig.ini.gx`:
~~~
File AppConfig.ini
{
	[Database]
	Server=localhost
	Port=5432
	Database=mydb
	Username=admin

	[Logging]
	Level=INFO
	FilePath=./logs/app.log

	#Properties
		Description = "Application configuration file"
	#End
}
~~~

# RELATED OBJECTS
- [Module](./object-module.md)
- [Image](./object-image.md)
