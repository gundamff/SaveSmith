import { describe, expect, it } from 'vitest'
import { parseLibraryFolderPaths } from '@host/steamLibraries'

describe('parseLibraryFolderPaths', () => {
  it('reads every library path from libraryfolders.vdf', () => {
    const vdf = `
"libraryfolders"
{
	"0"
	{
		"path"		"D:\\\\Program Files\\\\steam"
		"apps"
		{
			"4570720"		"23805388048"
		}
	}
	"1"
	{
		"path"		"F:\\\\SteamLibrary"
	}
}
`
    expect(parseLibraryFolderPaths(vdf)).toEqual([
      'D:\\Program Files\\steam',
      'F:\\SteamLibrary'
    ])
  })
})
